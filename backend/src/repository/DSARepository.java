package repository;

import model.DSAProblem;
import util.DatabaseConnection;

import java.sql.*;
import java.util.*;

public class DSARepository {

    public DSARepository() {}

    public DSARepository(String dataDir) {
        // Constructor maintained for backward compatibility
    }

    public List<DSAProblem> findByUserId(String userId) {
        List<DSAProblem> result = new ArrayList<>();
        if (userId == null) return result;
        String sql = """
            SELECT id, user_id, name, category, subtopic, difficulty, platform, notes, status, date_practiced, solved_at
            FROM dsa_problems
            WHERE user_id = ?
            ORDER BY solved_at DESC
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
            System.err.println("DSARepository.findByUserId error: " + e.getMessage());
        }
        return result;
    }

    public Optional<DSAProblem> findById(String id) {
        if (id == null) return Optional.empty();
        String sql = """
            SELECT id, user_id, name, category, subtopic, difficulty, platform, notes, status, date_practiced, solved_at
            FROM dsa_problems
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
            System.err.println("DSARepository.findById error: " + e.getMessage());
        }
        return Optional.empty();
    }

    public void saveProblem(DSAProblem problem) {
        if (problem == null || problem.getId() == null) return;
        String sql = """
            INSERT INTO dsa_problems (id, user_id, name, category, subtopic, difficulty, platform, notes, status, date_practiced, solved_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                category = VALUES(category),
                subtopic = VALUES(subtopic),
                difficulty = VALUES(difficulty),
                platform = VALUES(platform),
                notes = VALUES(notes),
                status = VALUES(status),
                date_practiced = VALUES(date_practiced),
                solved_at = VALUES(solved_at)
        """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, problem.getId());
            ps.setString(2, problem.getUserId());
            ps.setString(3, problem.getName());
            ps.setString(4, problem.getCategory());
            ps.setString(5, problem.getSubtopic() != null ? problem.getSubtopic() : "");
            ps.setString(6, problem.getDifficulty());
            ps.setString(7, problem.getPlatform());
            ps.setString(8, problem.getNotes() != null ? problem.getNotes() : "");
            ps.setString(9, problem.getStatus() != null ? problem.getStatus() : "Completed");
            ps.setString(10, problem.getDatePracticed() != null ? problem.getDatePracticed() : "");
            ps.setLong(11, problem.getSolvedAt() > 0 ? problem.getSolvedAt() : System.currentTimeMillis());
            ps.executeUpdate();
        } catch (SQLException e) {
            System.err.println("DSARepository.saveProblem error: " + e.getMessage());
            throw new RuntimeException("Failed to save DSA problem: " + e.getMessage(), e);
        }
    }

    public boolean deleteProblem(String id, String userId) {
        if (id == null || userId == null) return false;
        String sql = "DELETE FROM dsa_problems WHERE id = ? AND user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, id);
            ps.setString(2, userId);
            int rows = ps.executeUpdate();
            return rows > 0;
        } catch (SQLException e) {
            System.err.println("DSARepository.deleteProblem error: " + e.getMessage());
            return false;
        }
    }

    private DSAProblem mapResultSetToProblem(ResultSet rs) throws SQLException {
        DSAProblem p = new DSAProblem();
        p.setId(rs.getString("id"));
        p.setUserId(rs.getString("user_id"));
        p.setName(rs.getString("name"));
        p.setCategory(rs.getString("category"));
        try {
            p.setSubtopic(rs.getString("subtopic"));
        } catch (SQLException ignore) {
            p.setSubtopic("");
        }
        p.setDifficulty(rs.getString("difficulty"));
        p.setPlatform(rs.getString("platform"));
        p.setNotes(rs.getString("notes"));
        p.setStatus(rs.getString("status"));
        p.setDatePracticed(rs.getString("date_practiced"));
        p.setSolvedAt(rs.getLong("solved_at"));
        return p;
    }
}
