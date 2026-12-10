package repository;

import util.DatabaseConnection;

import java.sql.*;
import java.util.*;

public class ProgressRepository {

    public ProgressRepository() {}

    public ProgressRepository(String dataDir) {
        // Constructor maintained for backward compatibility
    }

    public Set<String> getCompletedCoreTopics(String userId) {
        Set<String> set = new HashSet<>();
        if (userId == null) return set;
        String sql = "SELECT topic_id FROM core_cs_progress WHERE user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    set.add(rs.getString("topic_id"));
                }
            }
        } catch (SQLException e) {
            System.err.println("ProgressRepository.getCompletedCoreTopics error: " + e.getMessage());
        }
        return set;
    }

    public void toggleCoreTopic(String userId, String topicId, boolean completed) {
        if (userId == null || topicId == null) return;
        if (completed) {
            String sql = "INSERT IGNORE INTO core_cs_progress (user_id, topic_id) VALUES (?, ?)";
            try (Connection conn = DatabaseConnection.getConnection();
                 PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, userId);
                ps.setString(2, topicId);
                ps.executeUpdate();
            } catch (SQLException e) {
                System.err.println("ProgressRepository.toggleCoreTopic (insert) error: " + e.getMessage());
            }
        } else {
            String sql = "DELETE FROM core_cs_progress WHERE user_id = ? AND topic_id = ?";
            try (Connection conn = DatabaseConnection.getConnection();
                 PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, userId);
                ps.setString(2, topicId);
                ps.executeUpdate();
            } catch (SQLException e) {
                System.err.println("ProgressRepository.toggleCoreTopic (delete) error: " + e.getMessage());
            }
        }
    }

    public Map<String, Integer> getAptitudeProgress(String userId) {
        Map<String, Integer> map = new HashMap<>();
        if (userId == null) return map;
        String sql = "SELECT topic_id, problems_solved FROM aptitude_progress WHERE user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    map.put(rs.getString("topic_id"), rs.getInt("problems_solved"));
                }
            }
        } catch (SQLException e) {
            System.err.println("ProgressRepository.getAptitudeProgress error: " + e.getMessage());
        }
        return map;
    }

    public void setAptitudeProblemsSolved(String userId, String topicId, int count) {
        if (userId == null || topicId == null) return;
        int safeCount = Math.max(0, count);
        String sql = """
            INSERT INTO aptitude_progress (user_id, topic_id, problems_solved)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE problems_solved = VALUES(problems_solved)
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            ps.setString(2, topicId);
            ps.setInt(3, safeCount);
            ps.executeUpdate();
        } catch (SQLException e) {
            System.err.println("ProgressRepository.setAptitudeProblemsSolved error: " + e.getMessage());
        }
    }

    public Map<String, String> getRecommendationPreferences(String userId, String scope) {
        Map<String, String> map = new LinkedHashMap<>();
        if (userId == null || scope == null) return map;
        String sql = "SELECT item_key, choice FROM recommendation_preferences WHERE user_id = ? AND scope = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            ps.setString(2, scope.trim().toLowerCase());
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    map.put(rs.getString("item_key"), rs.getString("choice"));
                }
            }
        } catch (SQLException e) {
            System.err.println("ProgressRepository.getRecommendationPreferences error: " + e.getMessage());
        }
        return map;
    }

    public void saveRecommendationPreference(String userId, String scope, String itemKey, String choice) {
        if (userId == null || scope == null || itemKey == null || choice == null) return;
        String sql = """
            INSERT INTO recommendation_preferences (user_id, scope, item_key, choice, updated_at)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                choice = VALUES(choice),
                updated_at = VALUES(updated_at)
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            ps.setString(2, scope.trim().toLowerCase());
            ps.setString(3, itemKey.trim());
            ps.setString(4, choice.trim().toLowerCase());
            ps.setLong(5, System.currentTimeMillis());
            ps.executeUpdate();
        } catch (SQLException e) {
            System.err.println("ProgressRepository.saveRecommendationPreference error: " + e.getMessage());
        }
    }
}
