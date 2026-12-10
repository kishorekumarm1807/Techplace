package util;

import model.*;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.*;

public class DataMigration {

    public static void migrateJsonDataIfEmpty(String dataDir) {
        try (Connection conn = DatabaseConnection.getConnection()) {
            // Check if users table is already populated
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT COUNT(*) FROM users")) {
                if (rs.next() && rs.getInt(1) > 0) {
                    // Already contains data, no automatic initial migration needed
                    return;
                }
            }

            System.out.println("Migrating existing JSON data from " + dataDir + " into MySQL...");
            migrateUsers(conn, dataDir);
            migrateDSA(conn, dataDir);
            migrateProgress(conn, dataDir);
            migrateAptitudeProblems(conn, dataDir);
            migrateQuizQuestions(conn, dataDir);
            migrateQuizAttempts(conn, dataDir);
            migrateStudyActivities(conn, dataDir);
            System.out.println("Data migration completed successfully!");
        } catch (Exception e) {
            System.err.println("Data migration note/warning: " + e.getMessage());
        }
    }

    private static void migrateUsers(Connection conn, String dataDir) {
        File file = new File(dataDir, "users.json");
        if (!file.exists()) return;
        try {
            String content = Files.readString(file.toPath(), StandardCharsets.UTF_8);
            List<Object> list = SimpleJson.parseArray(content);
            String sql = "INSERT IGNORE INTO users (id, username, password, name, college, target_role, graduation_year, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                for (Object obj : list) {
                    if (obj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        User u = User.fromMap((Map<String, Object>) obj);
                        ps.setString(1, u.getId());
                        ps.setString(2, u.getUsername());
                        ps.setString(3, u.getPassword());
                        ps.setString(4, u.getName());
                        ps.setString(5, u.getCollege() != null ? u.getCollege() : "");
                        ps.setString(6, u.getTargetRole() != null ? u.getTargetRole() : "Software Engineer");
                        ps.setString(7, u.getGraduationYear() != null ? u.getGraduationYear() : "2027");
                        ps.setLong(8, u.getCreatedAt());
                        ps.executeUpdate();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Migrate users failed: " + e.getMessage());
        }
    }

    private static void migrateDSA(Connection conn, String dataDir) {
        File file = new File(dataDir, "dsa_problems.json");
        if (!file.exists()) return;
        try {
            String content = Files.readString(file.toPath(), StandardCharsets.UTF_8);
            List<Object> list = SimpleJson.parseArray(content);
            String sql = "INSERT IGNORE INTO dsa_problems (id, user_id, name, category, difficulty, platform, notes, status, date_practiced, solved_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                for (Object obj : list) {
                    if (obj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        DSAProblem p = DSAProblem.fromMap((Map<String, Object>) obj);
                        ps.setString(1, p.getId());
                        ps.setString(2, p.getUserId());
                        ps.setString(3, p.getName());
                        ps.setString(4, p.getCategory());
                        ps.setString(5, p.getDifficulty());
                        ps.setString(6, p.getPlatform());
                        ps.setString(7, p.getNotes() != null ? p.getNotes() : "");
                        ps.setString(8, p.getStatus() != null ? p.getStatus() : "Completed");
                        ps.setString(9, p.getDatePracticed() != null ? p.getDatePracticed() : "");
                        ps.setLong(10, p.getSolvedAt());
                        ps.executeUpdate();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Migrate DSA failed: " + e.getMessage());
        }
    }

    private static void migrateProgress(Connection conn, String dataDir) {
        File file = new File(dataDir, "progress.json");
        if (!file.exists()) return;
        try {
            String content = Files.readString(file.toPath(), StandardCharsets.UTF_8);
            Map<String, Object> root = SimpleJson.parseObject(content);

            // Core CS
            if (root.get("coreCs") instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> coreMap = (Map<String, Object>) root.get("coreCs");
                String sql = "INSERT IGNORE INTO core_cs_progress (user_id, topic_id) VALUES (?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    for (Map.Entry<String, Object> entry : coreMap.entrySet()) {
                        String uId = entry.getKey();
                        if (entry.getValue() instanceof List) {
                            for (Object o : (List<?>) entry.getValue()) {
                                if (o != null) {
                                    ps.setString(1, uId);
                                    ps.setString(2, o.toString());
                                    ps.executeUpdate();
                                }
                            }
                        }
                    }
                }
            }

            // Aptitude
            if (root.get("aptitude") instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> aptMap = (Map<String, Object>) root.get("aptitude");
                String sql = "INSERT INTO aptitude_progress (user_id, topic_id, problems_solved) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE problems_solved = VALUES(problems_solved)";
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    for (Map.Entry<String, Object> entry : aptMap.entrySet()) {
                        String uId = entry.getKey();
                        if (entry.getValue() instanceof Map) {
                            for (Map.Entry<?, ?> tEntry : ((Map<?, ?>) entry.getValue()).entrySet()) {
                                if (tEntry.getValue() instanceof Number) {
                                    ps.setString(1, uId);
                                    ps.setString(2, tEntry.getKey().toString());
                                    ps.setInt(3, ((Number) tEntry.getValue()).intValue());
                                    ps.executeUpdate();
                                }
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Migrate progress failed: " + e.getMessage());
        }
    }

    private static void migrateAptitudeProblems(Connection conn, String dataDir) {
        File file = new File(dataDir, "aptitude_problems.json");
        if (!file.exists()) return;
        try {
            String content = Files.readString(file.toPath(), StandardCharsets.UTF_8);
            List<Object> list = SimpleJson.parseArray(content);
            String sql = "INSERT IGNORE INTO aptitude_problems (id, user_id, title, topic, difficulty, platform, notes, date_practiced, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                for (Object obj : list) {
                    if (obj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        AptitudeProblem p = AptitudeProblem.fromMap((Map<String, Object>) obj);
                        ps.setString(1, p.getId());
                        ps.setString(2, p.getUserId());
                        ps.setString(3, p.getTitle());
                        ps.setString(4, p.getTopic());
                        ps.setString(5, p.getDifficulty());
                        ps.setString(6, p.getPlatform());
                        ps.setString(7, p.getNotes() != null ? p.getNotes() : "");
                        ps.setString(8, p.getDatePracticed() != null ? p.getDatePracticed() : "");
                        ps.setString(9, p.getStatus() != null ? p.getStatus() : "Completed");
                        ps.setLong(10, p.getCreatedAt());
                        ps.executeUpdate();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Migrate aptitude problems failed: " + e.getMessage());
        }
    }

    private static void migrateQuizQuestions(Connection conn, String dataDir) {
        File file = new File(dataDir, "quiz_questions.json");
        if (!file.exists()) return;
        try {
            String content = Files.readString(file.toPath(), StandardCharsets.UTF_8);
            List<Object> list = SimpleJson.parseArray(content);
            String sql = "INSERT IGNORE INTO quiz_questions (id, topic_id, subject_or_type, question, options, correct_option_index, explanation) VALUES (?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                for (Object obj : list) {
                    if (obj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        QuizQuestion q = QuizQuestion.fromMap((Map<String, Object>) obj);
                        ps.setString(1, q.getId());
                        ps.setString(2, q.getTopicId());
                        ps.setString(3, q.getSubjectOrType());
                        ps.setString(4, q.getQuestion());
                        ps.setString(5, SimpleJson.stringify(q.getOptions()));
                        ps.setInt(6, q.getCorrectOptionIndex());
                        ps.setString(7, q.getExplanation() != null ? q.getExplanation() : "");
                        ps.executeUpdate();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Migrate quiz questions failed: " + e.getMessage());
        }
    }

    private static void migrateQuizAttempts(Connection conn, String dataDir) {
        File file = new File(dataDir, "quiz_attempts.json");
        if (!file.exists()) return;
        try {
            String content = Files.readString(file.toPath(), StandardCharsets.UTF_8);
            List<Object> list = SimpleJson.parseArray(content);
            String sql = "INSERT IGNORE INTO quiz_attempts (id, user_id, topic_id, topic_name, type, score, total_questions, attempt_number, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                for (Object obj : list) {
                    if (obj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        QuizAttempt a = QuizAttempt.fromMap((Map<String, Object>) obj);
                        ps.setString(1, a.getId());
                        ps.setString(2, a.getUserId());
                        ps.setString(3, a.getTopicId());
                        ps.setString(4, a.getTopicName());
                        ps.setString(5, a.getType());
                        ps.setInt(6, a.getScore());
                        ps.setInt(7, a.getTotalQuestions());
                        ps.setInt(8, a.getAttemptNumber());
                        ps.setLong(9, a.getTimestamp());
                        ps.executeUpdate();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Migrate quiz attempts failed: " + e.getMessage());
        }
    }

    private static void migrateStudyActivities(Connection conn, String dataDir) {
        File file = new File(dataDir, "study_activities.json");
        if (!file.exists()) return;
        try {
            String content = Files.readString(file.toPath(), StandardCharsets.UTF_8);
            List<Object> list = SimpleJson.parseArray(content);
            String sql = "INSERT IGNORE INTO study_activities (id, user_id, date, type, title, description, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                for (Object obj : list) {
                    if (obj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        StudyActivity a = StudyActivity.fromMap((Map<String, Object>) obj);
                        ps.setString(1, a.getId());
                        ps.setString(2, a.getUserId());
                        ps.setString(3, a.getDate());
                        ps.setString(4, a.getType());
                        ps.setString(5, a.getTitle());
                        ps.setString(6, a.getDescription() != null ? a.getDescription() : "");
                        ps.setLong(7, a.getTimestamp());
                        ps.executeUpdate();
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Migrate study activities failed: " + e.getMessage());
        }
    }
}
