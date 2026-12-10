package repository;

import model.StudyActivity;
import util.DatabaseConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class StudyActivityRepository {

    public StudyActivityRepository() {}

    public StudyActivityRepository(String dataDir) {
        // Preserved for constructor compatibility
    }

    public synchronized List<StudyActivity> findByUserId(String userId) {
        List<StudyActivity> result = new ArrayList<>();
        String sql = "SELECT id, user_id, date, type, title, description, timestamp FROM study_activities WHERE user_id = ? ORDER BY timestamp DESC";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    StudyActivity a = new StudyActivity();
                    a.setId(rs.getString("id"));
                    a.setUserId(rs.getString("user_id"));
                    a.setDate(rs.getString("date"));
                    a.setType(rs.getString("type"));
                    a.setTitle(rs.getString("title"));
                    a.setDescription(rs.getString("description"));
                    a.setTimestamp(rs.getLong("timestamp"));
                    result.add(a);
                }
            }
        } catch (SQLException e) {
            System.err.println("Error reading study activities from MySQL: " + e.getMessage());
        }
        return result;
    }

    public synchronized void addActivity(StudyActivity activity) {
        String sql = "INSERT INTO study_activities (id, user_id, date, type, title, description, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, activity.getId());
            ps.setString(2, activity.getUserId());
            ps.setString(3, activity.getDate());
            ps.setString(4, activity.getType());
            ps.setString(5, activity.getTitle());
            ps.setString(6, activity.getDescription() != null ? activity.getDescription() : "");
            ps.setLong(7, activity.getTimestamp());
            ps.executeUpdate();
        } catch (SQLException e) {
            System.err.println("Error adding study activity to MySQL: " + e.getMessage());
        }
    }

    public synchronized void save() {
        // No-op in MySQL persistence
    }
}
