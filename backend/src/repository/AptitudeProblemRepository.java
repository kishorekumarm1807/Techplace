package repository;

import model.AptitudeProblem;
import util.DatabaseConnection;

import java.sql.*;
import java.util.*;

public class AptitudeProblemRepository {

    public AptitudeProblemRepository() {}

    public AptitudeProblemRepository(String dataDir) {
        // Constructor maintained for backward compatibility
    }

    public List<AptitudeProblem> findByUserId(String userId) {
        List<AptitudeProblem> result = new ArrayList<>();
        if (userId == null) return result;
        String sql = """
            SELECT id, user_id, title, topic, difficulty, platform, notes, date_practiced, status, created_at
            FROM aptitude_problems
            WHERE user_id = ?
            ORDER BY created_at DESC
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    result.add(mapResultSetToProblem(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("AptitudeProblemRepository.findByUserId error: " + e.getMessage());
        }
        return result;
    }

    public Optional<AptitudeProblem> findById(String id) {
        if (id == null) return Optional.empty();
        String sql = """
            SELECT id, user_id, title, topic, difficulty, platform, notes, date_practiced, status, created_at
            FROM aptitude_problems
            WHERE id = ?
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToProblem(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("AptitudeProblemRepository.findById error: " + e.getMessage());
        }
        return Optional.empty();
    }

    public void saveProblem(AptitudeProblem problem) {
        if (problem == null || problem.getId() == null) return;
        String sql = """
            INSERT INTO aptitude_problems (id, user_id, title, topic, difficulty, platform, notes, date_practiced, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                title = VALUES(title),
                topic = VALUES(topic),
                difficulty = VALUES(difficulty),
                platform = VALUES(platform),
                notes = VALUES(notes),
                date_practiced = VALUES(date_practiced),
                status = VALUES(status),
                created_at = VALUES(created_at)
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, problem.getId());
            ps.setString(2, problem.getUserId());
            ps.setString(3, problem.getTitle());
            ps.setString(4, problem.getTopic());
            ps.setString(5, problem.getDifficulty() != null ? problem.getDifficulty() : "Medium");
            ps.setString(6, problem.getPlatform() != null ? problem.getPlatform() : "IndiaBIX");
            ps.setString(7, problem.getNotes() != null ? problem.getNotes() : "");
            ps.setString(8, problem.getDatePracticed() != null ? problem.getDatePracticed() : "");
            ps.setString(9, problem.getStatus() != null ? problem.getStatus() : "Completed");
            ps.setLong(10, problem.getCreatedAt() > 0 ? problem.getCreatedAt() : System.currentTimeMillis());
            ps.executeUpdate();
        } catch (SQLException e) {
            System.err.println("AptitudeProblemRepository.saveProblem error: " + e.getMessage());
            throw new RuntimeException("Failed to save aptitude problem: " + e.getMessage(), e);
        }
    }

    public boolean deleteProblem(String id, String userId) {
        if (id == null || userId == null) return false;
        String sql = "DELETE FROM aptitude_problems WHERE id = ? AND user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.setString(2, userId);
            int rows = ps.executeUpdate();
            return rows > 0;
        } catch (SQLException e) {
            System.err.println("AptitudeProblemRepository.deleteProblem error: " + e.getMessage());
            return false;
        }
    }

    private AptitudeProblem mapResultSetToProblem(ResultSet rs) throws SQLException {
        AptitudeProblem p = new AptitudeProblem();
        p.setId(rs.getString("id"));
        p.setUserId(rs.getString("user_id"));
        p.setTitle(rs.getString("title"));
        p.setTopic(rs.getString("topic"));
        p.setDifficulty(rs.getString("difficulty"));
        p.setPlatform(rs.getString("platform"));
        p.setNotes(rs.getString("notes"));
        p.setDatePracticed(rs.getString("date_practiced"));
        p.setStatus(rs.getString("status"));
        p.setCreatedAt(rs.getLong("created_at"));
        return p;
    }
}
