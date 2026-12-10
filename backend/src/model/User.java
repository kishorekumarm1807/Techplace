package model;

import java.util.HashMap;
import java.util.Map;

public class User {
    public static final String FIXED_TARGET_ROLE = "Software Development Engineer";

    private String id;
    private String username;
    private String password;
    private String name;
    private String email = "";
    private String college = "";
    private String course = "";
    private String department = "";
    private String studyYear = "";
    private String targetRole = FIXED_TARGET_ROLE;
    private String graduationYear = "2027";
    private String githubUrl = "";
    private String linkedinUrl = "";
    private String bio = "";
    private String avatarUrl = "";
    private long createdAt;
    private int loginCount = 1;

    public User() {}

    public User(String id, String username, String password, String name, String college, String targetRole, String graduationYear) {
        this(id, username, password, name, college, "", "", "", FIXED_TARGET_ROLE, graduationYear);
    }

    public User(String id, String username, String password, String name,
                String college, String course, String department, String studyYear,
                String targetRole, String graduationYear) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.name = name;
        this.college = college != null ? college : "";
        this.course = course != null ? course : "";
        this.department = department != null ? department : "";
        this.studyYear = studyYear != null ? studyYear : "";
        this.targetRole = FIXED_TARGET_ROLE;
        this.graduationYear = graduationYear != null ? graduationYear : "2027";
        this.createdAt = System.currentTimeMillis();
        this.loginCount = 1;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email != null ? email : ""; }
    public void setEmail(String email) { this.email = email != null ? email : ""; }

    public String getCollege() { return college != null ? college : ""; }
    public void setCollege(String college) { this.college = college != null ? college : ""; }

    public String getCourse() { return course != null ? course : ""; }
    public void setCourse(String course) { this.course = course != null ? course : ""; }

    public String getDepartment() { return department != null ? department : ""; }
    public void setDepartment(String department) { this.department = department != null ? department : ""; }

    public String getStudyYear() { return studyYear != null ? studyYear : ""; }
    public void setStudyYear(String studyYear) { this.studyYear = studyYear != null ? studyYear : ""; }

    public String getTargetRole() { return FIXED_TARGET_ROLE; }
    public void setTargetRole(String targetRole) { this.targetRole = FIXED_TARGET_ROLE; }

    public String getGraduationYear() { return graduationYear != null ? graduationYear : "2027"; }
    public void setGraduationYear(String graduationYear) { this.graduationYear = graduationYear != null ? graduationYear : "2027"; }

    public String getGithubUrl() { return githubUrl != null ? githubUrl : ""; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl != null ? githubUrl : ""; }

    public String getLinkedinUrl() { return linkedinUrl != null ? linkedinUrl : ""; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl != null ? linkedinUrl : ""; }

    public String getBio() { return bio != null ? bio : ""; }
    public void setBio(String bio) { this.bio = bio != null ? bio : ""; }

    public String getAvatarUrl() { return avatarUrl != null ? avatarUrl : ""; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl != null ? avatarUrl : ""; }

    public long getCreatedAt() { return createdAt; }
    public void setCreatedAt(long createdAt) { this.createdAt = createdAt; }

    public int getLoginCount() { return loginCount; }
    public void setLoginCount(int loginCount) { this.loginCount = loginCount; }

    public Map<String, Object> toMap(boolean includePassword) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", id);
        map.put("username", username);
        if (includePassword) map.put("password", password);
        map.put("name", name != null && !name.isBlank() ? name : username);
        map.put("email", getEmail());
        map.put("college", getCollege());
        map.put("course", getCourse());
        map.put("department", getDepartment());
        map.put("studyYear", getStudyYear());
        map.put("targetRole", getTargetRole());
        map.put("graduationYear", getGraduationYear());
        map.put("githubUrl", getGithubUrl());
        map.put("linkedinUrl", getLinkedinUrl());
        map.put("bio", getBio());
        map.put("avatarUrl", getAvatarUrl());
        map.put("createdAt", createdAt);
        map.put("loginCount", loginCount);
        map.put("isFirstLogin", loginCount <= 1);
        return map;
    }

    public static User fromMap(Map<String, Object> map) {
        User u = new User();
        u.id = (String) map.get("id");
        u.username = (String) map.get("username");
        u.password = (String) map.get("password");
        u.name = (String) map.get("name");
        u.setEmail((String) map.get("email"));
        u.setCollege((String) map.get("college"));
        u.setCourse((String) map.get("course"));
        u.setDepartment((String) map.get("department"));
        u.setStudyYear((String) map.get("studyYear"));
        u.setTargetRole((String) map.get("targetRole"));
        u.setGraduationYear((String) map.get("graduationYear"));
        u.setGithubUrl((String) map.get("githubUrl"));
        u.setLinkedinUrl((String) map.get("linkedinUrl"));
        u.setBio((String) map.get("bio"));
        u.setAvatarUrl((String) map.get("avatarUrl"));
        if (map.get("createdAt") instanceof Number) {
            u.createdAt = ((Number) map.get("createdAt")).longValue();
        } else {
            u.createdAt = System.currentTimeMillis();
        }
        if (map.get("loginCount") instanceof Number) {
            u.loginCount = ((Number) map.get("loginCount")).intValue();
        } else {
            u.loginCount = 1;
        }
        return u;
    }
}
