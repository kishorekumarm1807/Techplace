
package service;

import model.User;
import repository.UserRepository;
import util.PasswordUtil;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public class AuthService {
    private final UserRepository userRepository;

    // token -> userId
    private final Map<String, String> sessionTokens = new ConcurrentHashMap<>();

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public synchronized Map<String, Object> register(
            String username, String password, String name,
            String college, String targetRole, String graduationYear) {
        return register(username, password, name, college, "", "", "", graduationYear);
    }

    public synchronized Map<String, Object> register(
            String username, String password, String name,
            String college, String course, String department,
            String studyYear, String graduationYear) {

        Map<String, Object> response = new HashMap<>();

        String cleanName = asStr(name);
        String cleanUsername = asStr(username);
        String cleanCollege = asStr(college);
        String cleanCourse = asStr(course);
        String cleanDepartment = asStr(department);
        String cleanStudyYear = asStr(studyYear);
        String cleanGradYear = asStr(graduationYear);

        if (cleanName.isBlank()) {
            response.put("error", "Full Candidate Name is required");
            return response;
        }
        if (cleanName.length() > 150) {
            response.put("error", "Full Candidate Name must be 150 characters or less");
            return response;
        }
        if (cleanUsername.isBlank()) {
            response.put("error", "Candidate Username / Student ID is required");
            return response;
        }
        String passwordError = validatePasswordStrength(password);
        if (passwordError != null) {
            response.put("error", passwordError);
            return response;
        }
        if (cleanCollege.isBlank()) {
            response.put("error", "College / Campus is required");
            return response;
        }
        if (cleanCourse.isBlank()) {
            response.put("error", "Degree / Course is required");
            return response;
        }
        if (cleanDepartment.isBlank()) {
            response.put("error", "Department / Major is required");
            return response;
        }
        if (cleanStudyYear.isBlank()) {
            response.put("error", "Current Year of Study is required");
            return response;
        }
        if (cleanGradYear.isBlank() || !cleanGradYear.matches("^20\\d{2}$")) {
            response.put("error", "Graduation Year is required and must be a valid 4-digit year (e.g. 2027)");
            return response;
        }

        if (userRepository.findByUsername(cleanUsername).isPresent()) {
            response.put("error", "This username is already taken. Please choose another username.");
            return response;
        }

        String hashedPassword = PasswordUtil.hashPassword(password);

        String userId = "u_" + UUID.randomUUID().toString().substring(0, 8);
        User user = new User(
                userId, cleanUsername, hashedPassword,
                cleanName, cleanCollege, cleanCourse, cleanDepartment,
                cleanStudyYear, User.FIXED_TARGET_ROLE, cleanGradYear
        );

        try {
            userRepository.saveUser(user);
        } catch (IllegalArgumentException dupEx) {
            response.put("error", "This username is already taken. Please choose another username.");
            return response;
        }

        String token = "tok_" + UUID.randomUUID().toString();
        sessionTokens.put(token, userId);

        response.put("success", true);
        response.put("token", token);
        response.put("isFirstLogin", true);
        response.put("user", user.toMap(false));

        return response;
    }

    public synchronized Map<String, Object> login(String username, String password) {

        Map<String, Object> response = new HashMap<>();

        if (username == null || password == null) {
            response.put("error", "Username and password required");
            return response;
        }

        Optional<User> opt = userRepository.findByUsername(username.trim());

        if (opt.isEmpty()) {
            response.put("error", "Invalid username or password");
            return response;
        }

        User user = opt.get();
        String storedPassword = user.getPassword();

        boolean passwordMatches;

        if (PasswordUtil.isHashed(storedPassword)) {
            passwordMatches = PasswordUtil.verifyPassword(password, storedPassword);
        } else {
            // Temporary compatibility for existing plaintext passwords
            passwordMatches = storedPassword != null && storedPassword.equals(password);

            // Upgrade the existing password to BCrypt after successful login
            if (passwordMatches) {
                user.setPassword(PasswordUtil.hashPassword(password));
                userRepository.saveUser(user);
            }
        }

        if (!passwordMatches) {
            response.put("error", "Invalid username or password");
            return response;
        }

        String token = "tok_" + UUID.randomUUID().toString();
        sessionTokens.put(token, user.getId());

        int nextCount = user.getLoginCount() + 1;
        user.setLoginCount(nextCount);
        userRepository.updateLoginCount(user.getId(), nextCount);

        Map<String, Object> userMap = user.toMap(false);
        userMap.put("isFirstLogin", nextCount <= 1);

        response.put("success", true);
        response.put("token", token);
        response.put("user", userMap);
        response.put("isFirstLogin", nextCount <= 1);

        return response;
    }

    public Map<String, Object> checkUsernameAvailability(String username) {
        String cleanUsername = asStr(username);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("username", cleanUsername);
        if (cleanUsername.isBlank()) {
            res.put("available", false);
            res.put("error", "Candidate Username / Student ID is required");
            return res;
        }
        boolean taken = userRepository.findByUsername(cleanUsername).isPresent();
        res.put("available", !taken);
        if (taken) {
            res.put("error", "This username is already taken. Please choose another username.");
        }
        return res;
    }

    public String validatePasswordStrength(String password) {
        if (password == null || password.isEmpty()) {
            return "Password is required and must include at least 8 characters, an uppercase letter, a lowercase letter, a number (0-9), and a special symbol.";
        }
        List<String> missing = new ArrayList<>();
        if (password.length() < 8) missing.add("at least 8 characters");
        if (!password.chars().anyMatch(Character::isUpperCase)) missing.add("an uppercase letter (A-Z)");
        if (!password.chars().anyMatch(Character::isLowerCase)) missing.add("a lowercase letter (a-z)");
        if (!password.chars().anyMatch(Character::isDigit)) missing.add("a number (0-9)");
        if (!password.chars().anyMatch(c -> !Character.isLetterOrDigit(c) && !Character.isWhitespace(c))) {
            missing.add("a special symbol (e.g. @, #, $, !, %)");
        }
        if (missing.isEmpty()) {
            return null;
        }
        return "Password must include " + String.join(", ", missing) + ".";
    }

    public synchronized void logout(String token) {
        if (token != null) {
            sessionTokens.remove(token);
        }
    }

    public synchronized Optional<User> authenticate(String token) {
        if (token == null) {
            return Optional.empty();
        }

        String userId = sessionTokens.get(token);

        if (userId == null) {
            return Optional.empty();
        }

        return userRepository.findById(userId);
    }

    public synchronized Map<String, Object> updateProfile(
            String userId, String name, String college,
            String targetRole, String graduationYear) {
        return updateProfile(userId, Map.of(
                "name", name != null ? name : "",
                "college", college != null ? college : "",
                "graduationYear", graduationYear != null ? graduationYear : ""
        ));
    }

    public synchronized Map<String, Object> updateProfile(String userId, Map<String, Object> fields) {
        Map<String, Object> res = new HashMap<>();

        Optional<User> opt = userRepository.findById(userId);
        if (opt.isEmpty()) {
            res.put("error", "User not found");
            return res;
        }

        User u = opt.get();

        // Allow standalone avatar photo update/removal without triggering full academic form re-entry
        boolean isAvatarOnly = fields.containsKey("avatarUrl")
                && fields.size() == 1;
        if (isAvatarOnly) {
            String av = fields.get("avatarUrl") != null ? fields.get("avatarUrl").toString().trim() : "";
            if (!av.isEmpty() && !av.startsWith("data:image/") && !av.startsWith("https://") && !av.startsWith("http://")) {
                res.put("error", "Avatar must be a valid image upload or image URL");
                return res;
            }
            if (av.length() > 350_000) {
                res.put("error", "Avatar image is too large (max ~250 KB after resize)");
                return res;
            }
            u.setAvatarUrl(av);
            userRepository.saveUser(u);
            res.put("success", true);
            res.put("user", u.toMap(false));
            return res;
        }

        String rawName = fields.containsKey("name") ? asStr(fields.get("name")) : asStr(u.getName());
        if (rawName.isBlank()) {
            res.put("error", "Full Name is required");
            return res;
        }
        if (rawName.length() > 150) {
            res.put("error", "Full Name must be 150 characters or less");
            return res;
        }
        u.setName(rawName);

        if (fields.containsKey("email")) {
            String rawEmail = asStr(fields.get("email"));
            if (!rawEmail.isEmpty() && !rawEmail.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
                res.put("error", "Please enter a valid email address");
                return res;
            }
            u.setEmail(rawEmail);
        }

        // Compulsory Academic Details
        String college = fields.containsKey("college") ? asStr(fields.get("college")) : asStr(u.getCollege());
        if (college.isBlank()) {
            res.put("error", "College / University is required");
            return res;
        }
        String course = fields.containsKey("course") ? asStr(fields.get("course")) : asStr(u.getCourse());
        if (course.isBlank()) {
            res.put("error", "Degree / Course is required");
            return res;
        }
        String department = fields.containsKey("department") ? asStr(fields.get("department")) : asStr(u.getDepartment());
        if (department.isBlank()) {
            res.put("error", "Department / Major is required");
            return res;
        }
        String studyYear = fields.containsKey("studyYear") ? asStr(fields.get("studyYear")) : asStr(u.getStudyYear());
        if (studyYear.isBlank()) {
            res.put("error", "Current Year of Study is required");
            return res;
        }
        String gradYear = fields.containsKey("graduationYear") ? asStr(fields.get("graduationYear")) : asStr(u.getGraduationYear());
        if (gradYear.isBlank() || !gradYear.matches("^20\\d{2}$")) {
            res.put("error", "Graduation Year is required and must be a valid 4-digit year (e.g. 2027)");
            return res;
        }

        u.setCollege(college);
        u.setCourse(course);
        u.setDepartment(department);
        u.setStudyYear(studyYear);
        u.setGraduationYear(gradYear);

        // Target Placement Role is fixed platform-wide and cannot be changed via profile editing.
        u.setTargetRole(User.FIXED_TARGET_ROLE);

        if (fields.containsKey("githubUrl")) {
            String gh = normalizeUrl(asStr(fields.get("githubUrl")));
            if (!gh.isEmpty() && !(gh.startsWith("http://") || gh.startsWith("https://")) || (!gh.isEmpty() && !gh.contains("."))) {
                res.put("error", "Please enter a valid GitHub URL (e.g. https://github.com/username)");
                return res;
            }
            u.setGithubUrl(gh);
        }
        if (fields.containsKey("linkedinUrl")) {
            String li = normalizeUrl(asStr(fields.get("linkedinUrl")));
            if (!li.isEmpty() && !(li.startsWith("http://") || li.startsWith("https://")) || (!li.isEmpty() && !li.contains("."))) {
                res.put("error", "Please enter a valid LinkedIn URL (e.g. https://linkedin.com/in/username)");
                return res;
            }
            u.setLinkedinUrl(li);
        }

        if (fields.containsKey("avatarUrl")) {
            String av = fields.get("avatarUrl") != null ? fields.get("avatarUrl").toString().trim() : "";
            if (!av.isEmpty() && !av.startsWith("data:image/") && !av.startsWith("https://") && !av.startsWith("http://")) {
                res.put("error", "Avatar must be a valid image upload or image URL");
                return res;
            }
            if (av.length() > 350_000) {
                res.put("error", "Avatar image is too large (max ~250 KB after resize)");
                return res;
            }
            u.setAvatarUrl(av);
        }

        userRepository.saveUser(u);

        res.put("success", true);
        res.put("user", u.toMap(false));
        return res;
    }

    public synchronized Map<String, Object> updatePlacementGoal(String userId, String targetRole, boolean confirmed) {
        Map<String, Object> res = new HashMap<>();
        res.put("error", "Target Placement Role is fixed as " + User.FIXED_TARGET_ROLE + " and cannot be modified.");
        return res;
    }

    private String asStr(Object val) {
        return val != null ? val.toString().trim() : "";
    }

    private String normalizeUrl(String url) {
        if (url == null || url.isBlank()) return "";
        if (!url.contains("://") && (url.startsWith("github.com/") || url.startsWith("www.github.com/") || url.startsWith("linkedin.com/") || url.startsWith("www.linkedin.com/"))) {
            return "https://" + url;
        }
        return url;
    }
}
