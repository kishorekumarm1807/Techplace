package repository;

import model.User;
import util.DatabaseConnection;

import java.sql.*;
import java.util.*;

public class UserRepository {

    private static final String USER_SELECT =
            "SELECT id, username, password, name, email, college, course, department, study_year, " +
            "target_role, graduation_year, github_url, linkedin_url, bio, avatar_url, created_at, login_count FROM users";

    public UserRepository() {}

    public UserRepository(String dataDir) {
        // Constructor maintained for backward compatibility
    }

    public Optional<User> findById(String id) {
        if (id == null) return Optional.empty();
        String sql = USER_SELECT + " WHERE id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToUser(rs));
                }
            }
        } catch (SQLException e) {
            return findByIdLegacy(id);
        }
        return Optional.empty();
    }

    private Optional<User> findByIdLegacy(String id) {
        String sql = "SELECT id, username, password, name, college, target_role, graduation_year, created_at FROM users WHERE id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToUser(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("UserRepository.findById error: " + e.getMessage());
        }
        return Optional.empty();
    }

    public Optional<User> findByUsername(String username) {
        if (username == null) return Optional.empty();
        String sql = USER_SELECT + " WHERE LOWER(username) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username.trim());
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToUser(rs));
                }
            }
        } catch (SQLException e) {
            return findByUsernameLegacy(username);
        }
        return Optional.empty();
    }

    private Optional<User> findByUsernameLegacy(String username) {
        String sql = "SELECT id, username, password, name, college, target_role, graduation_year, created_at FROM users WHERE LOWER(username) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username.trim());
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToUser(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("UserRepository.findByUsername error: " + e.getMessage());
        }
        return Optional.empty();
    }

    public void updateLoginCount(String userId, int newCount) {
        if (userId == null) return;
        String sql = "UPDATE users SET login_count = ? WHERE id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, newCount);
            ps.setString(2, userId);
            ps.executeUpdate();
        } catch (SQLException e) {
            System.err.println("UserRepository.updateLoginCount error: " + e.getMessage());
        }
    }

    public void saveUser(User user) {
        if (user == null || user.getId() == null) return;
        String sql = """
            INSERT INTO users (
                id, username, password, name, email, college, course, department, study_year,
                target_role, graduation_year, github_url, linkedin_url, bio, avatar_url, created_at, login_count
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                username = VALUES(username),
                password = VALUES(password),
                name = VALUES(name),
                email = VALUES(email),
                college = VALUES(college),
                course = VALUES(course),
                department = VALUES(department),
                study_year = VALUES(study_year),
                target_role = VALUES(target_role),
                graduation_year = VALUES(graduation_year),
                github_url = VALUES(github_url),
                linkedin_url = VALUES(linkedin_url),
                bio = VALUES(bio),
                avatar_url = VALUES(avatar_url),
                login_count = VALUES(login_count)
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, user.getId());
            ps.setString(2, user.getUsername());
            ps.setString(3, user.getPassword());
            ps.setString(4, user.getName() != null ? user.getName() : user.getUsername());
            ps.setString(5, user.getEmail());
            ps.setString(6, user.getCollege());
            ps.setString(7, user.getCourse());
            ps.setString(8, user.getDepartment());
            ps.setString(9, user.getStudyYear());
            ps.setString(10, user.getTargetRole());
            ps.setString(11, user.getGraduationYear());
            ps.setString(12, user.getGithubUrl());
            ps.setString(13, user.getLinkedinUrl());
            ps.setString(14, user.getBio());
            ps.setString(15, user.getAvatarUrl());
            ps.setLong(16, user.getCreatedAt() > 0 ? user.getCreatedAt() : System.currentTimeMillis());
            ps.setInt(17, user.getLoginCount() > 0 ? user.getLoginCount() : 1);
            ps.executeUpdate();
        } catch (SQLException e) {
            if (isDuplicateKeyError(e)) {
                throw new IllegalArgumentException("This username is already taken. Please choose another username.");
            }
            System.err.println("UserRepository.saveUser primary failed, trying legacy: " + e.getMessage());
            saveUserLegacy(user);
        }
    }

    private boolean isDuplicateKeyError(SQLException e) {
        return e instanceof SQLIntegrityConstraintViolationException
                || e.getErrorCode() == 1062
                || (e.getMessage() != null && e.getMessage().toLowerCase().contains("duplicate entry"));
    }

    private void saveUserLegacy(User user) {
        String sql = """
            INSERT INTO users (id, username, password, name, college, target_role, graduation_year, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                username = VALUES(username),
                password = VALUES(password),
                name = VALUES(name),
                college = VALUES(college),
                target_role = VALUES(target_role),
                graduation_year = VALUES(graduation_year)
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, user.getId());
            ps.setString(2, user.getUsername());
            ps.setString(3, user.getPassword());
            ps.setString(4, user.getName() != null ? user.getName() : user.getUsername());
            ps.setString(5, user.getCollege());
            ps.setString(6, user.getTargetRole());
            ps.setString(7, user.getGraduationYear());
            ps.setLong(8, user.getCreatedAt() > 0 ? user.getCreatedAt() : System.currentTimeMillis());
            ps.executeUpdate();
        } catch (SQLException e) {
            if (isDuplicateKeyError(e)) {
                throw new IllegalArgumentException("This username is already taken. Please choose another username.");
            }
            System.err.println("UserRepository.saveUser error: " + e.getMessage());
            throw new RuntimeException("Failed to save user: " + e.getMessage(), e);
        }
    }

    public List<User> findAll() {
        List<User> list = new ArrayList<>();
        String sql = USER_SELECT + " ORDER BY created_at DESC";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(mapResultSetToUser(rs));
            }
        } catch (SQLException e) {
            System.err.println("UserRepository.findAll error: " + e.getMessage());
        }
        return list;
    }

    private User mapResultSetToUser(ResultSet rs) throws SQLException {
        User u = new User();
        u.setId(rs.getString("id"));
        u.setUsername(rs.getString("username"));
        u.setPassword(getSafeString(rs, "password", ""));
        u.setName(getSafeString(rs, "name", u.getUsername()));
        u.setEmail(getSafeString(rs, "email", ""));
        u.setCollege(getSafeString(rs, "college", ""));
        u.setCourse(getSafeString(rs, "course", ""));
        u.setDepartment(getSafeString(rs, "department", ""));
        u.setStudyYear(getSafeString(rs, "study_year", ""));
        u.setTargetRole(getSafeString(rs, "target_role", User.FIXED_TARGET_ROLE));
        u.setGraduationYear(getSafeString(rs, "graduation_year", "2027"));
        u.setGithubUrl(getSafeString(rs, "github_url", ""));
        u.setLinkedinUrl(getSafeString(rs, "linkedin_url", ""));
        u.setBio(getSafeString(rs, "bio", ""));
        u.setAvatarUrl(getSafeString(rs, "avatar_url", ""));
        u.setCreatedAt(rs.getLong("created_at"));
        try {
            int lc = rs.getInt("login_count");
            if (!rs.wasNull()) {
                u.setLoginCount(lc);
            }
        } catch (SQLException ignored) {
            u.setLoginCount(1);
        }
        return u;
    }

    private String getSafeString(ResultSet rs, String column, String def) {
        try {
            String val = rs.getString(column);
            return val != null ? val : def;
        } catch (SQLException ignored) {
            return def;
        }
    }
}
