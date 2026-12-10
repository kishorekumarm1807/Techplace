package repository;

import model.QuizAttempt;
import model.QuizQuestion;
import util.DatabaseConnection;
import util.SimpleJson;

import java.sql.*;
import java.util.*;

public class QuizRepository {

    private static final String QUESTION_SELECT =
            "SELECT id, topic_id, subject_or_type, subject_id, difficulty, question_type, question, options, correct_option_index, explanation FROM quiz_questions";

    public QuizRepository() {}

    public QuizRepository(String dataDir) {
        // Preserved for constructor compatibility
    }

    public synchronized void addQuestions(List<QuizQuestion> newQuestions) {
        if (newQuestions == null || newQuestions.isEmpty()) return;
        String sql = "INSERT INTO quiz_questions (id, topic_id, subject_or_type, subject_id, difficulty, question_type, question, options, correct_option_index, explanation) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) " +
                     "ON DUPLICATE KEY UPDATE topic_id = VALUES(topic_id), subject_or_type = VALUES(subject_or_type), " +
                     "subject_id = VALUES(subject_id), difficulty = VALUES(difficulty), question_type = VALUES(question_type), " +
                     "question = VALUES(question), options = VALUES(options), " +
                     "correct_option_index = VALUES(correct_option_index), explanation = VALUES(explanation)";
        try (Connection conn = DatabaseConnection.getConnection()) {
            boolean originalAutoCommit = conn.getAutoCommit();
            conn.setAutoCommit(false);
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                int count = 0;
                for (QuizQuestion q : newQuestions) {
                    ps.setString(1, q.getId());
                    ps.setString(2, q.getTopicId());
                    ps.setString(3, q.getSubjectOrType());
                    ps.setString(4, q.getSubjectId() != null ? q.getSubjectId() : "");
                    ps.setString(5, q.getDifficulty() != null ? q.getDifficulty() : "Medium");
                    ps.setString(6, q.getQuestionType() != null ? q.getQuestionType() : "conceptual");
                    ps.setString(7, q.getQuestion());
                    ps.setString(8, SimpleJson.stringify(q.getOptions()));
                    ps.setInt(9, q.getCorrectOptionIndex());
                    ps.setString(10, q.getExplanation() != null ? q.getExplanation() : "");
                    ps.addBatch();
                    count++;
                    if (count % 200 == 0) {
                        ps.executeBatch();
                    }
                }
                ps.executeBatch();
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            } finally {
                conn.setAutoCommit(originalAutoCommit);
            }
        } catch (SQLException e) {
            System.err.println("Error saving quiz questions to MySQL: " + e.getMessage());
        }
    }

    public synchronized List<QuizQuestion> getAllQuestions() {
        List<QuizQuestion> list = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(QUESTION_SELECT);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(mapRowToQuestion(rs));
            }
        } catch (SQLException e) {
            System.err.println("Error reading all quiz questions from MySQL: " + e.getMessage());
        }
        return list;
    }

    public synchronized List<QuizQuestion> getQuestionsByTopic(String topicId) {
        List<QuizQuestion> list = new ArrayList<>();
        String sql = QUESTION_SELECT + " WHERE LOWER(topic_id) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, topicId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRowToQuestion(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("Error reading quiz questions by topic from MySQL: " + e.getMessage());
        }
        return list;
    }

    public synchronized List<QuizQuestion> getQuestionsBySubject(String subjectId) {
        List<QuizQuestion> list = new ArrayList<>();
        String sql = QUESTION_SELECT + " WHERE LOWER(subject_id) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, subjectId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRowToQuestion(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("Error reading quiz questions by subject from MySQL: " + e.getMessage());
        }
        return list;
    }

    public synchronized List<QuizQuestion> getQuestionsByType(String type) {
        List<QuizQuestion> list = new ArrayList<>();
        String sql = QUESTION_SELECT + " WHERE LOWER(subject_or_type) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, type);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRowToQuestion(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("Error reading quiz questions by type from MySQL: " + e.getMessage());
        }
        return list;
    }

    public synchronized Optional<QuizQuestion> getQuestionById(String id) {
        String sql = QUESTION_SELECT + " WHERE id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapRowToQuestion(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("Error reading quiz question by id from MySQL: " + e.getMessage());
        }
        return Optional.empty();
    }

    public synchronized void recordAttempt(QuizAttempt attempt) {
        String sql = "INSERT INTO quiz_attempts (id, user_id, topic_id, topic_name, type, subject_id, difficulty, score, incorrect_count, total_questions, attempt_number, details_json, timestamp) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, attempt.getId());
            ps.setString(2, attempt.getUserId());
            ps.setString(3, attempt.getTopicId());
            ps.setString(4, attempt.getTopicName());
            ps.setString(5, attempt.getType());
            ps.setString(6, attempt.getSubjectId() != null ? attempt.getSubjectId() : "");
            ps.setString(7, attempt.getDifficulty() != null ? attempt.getDifficulty() : "ALL");
            ps.setInt(8, attempt.getScore());
            ps.setInt(9, attempt.getIncorrectCount());
            ps.setInt(10, attempt.getTotalQuestions());
            ps.setInt(11, attempt.getAttemptNumber());
            ps.setString(12, attempt.getDetailsJson() != null ? attempt.getDetailsJson() : "");
            ps.setLong(13, attempt.getTimestamp());
            ps.executeUpdate();
        } catch (SQLException e) {
            System.err.println("Error recording quiz attempt in MySQL: " + e.getMessage());
        }
    }

    public synchronized List<QuizAttempt> getAttemptsByUser(String userId) {
        List<QuizAttempt> list = new ArrayList<>();
        String sql = "SELECT id, user_id, topic_id, topic_name, type, subject_id, difficulty, score, incorrect_count, total_questions, attempt_number, details_json, timestamp " +
                     "FROM quiz_attempts WHERE user_id = ? ORDER BY timestamp DESC";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    QuizAttempt a = new QuizAttempt();
                    a.setId(rs.getString("id"));
                    a.setUserId(rs.getString("user_id"));
                    a.setTopicId(rs.getString("topic_id"));
                    a.setTopicName(rs.getString("topic_name"));
                    a.setType(rs.getString("type"));
                    a.setSubjectId(rs.getString("subject_id"));
                    a.setDifficulty(rs.getString("difficulty"));
                    int score = rs.getInt("score");
                    int total = rs.getInt("total_questions");
                    int inc = rs.getInt("incorrect_count");
                    if (inc == 0 && total > score) {
                        inc = total - score;
                    }
                    a.setScore(score);
                    a.setIncorrectCount(inc);
                    a.setTotalQuestions(total);
                    a.setAttemptNumber(rs.getInt("attempt_number"));
                    a.setDetailsJson(rs.getString("details_json"));
                    a.setTimestamp(rs.getLong("timestamp"));
                    list.add(a);
                }
            }
        } catch (SQLException e) {
            System.err.println("Error reading quiz attempts from MySQL: " + e.getMessage());
        }
        return list;
    }

    public synchronized int getAttemptCountForTopic(String userId, String topicId) {
        String sql = "SELECT COUNT(*) FROM quiz_attempts WHERE user_id = ? AND LOWER(topic_id) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, userId);
            ps.setString(2, topicId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt(1);
                }
            }
        } catch (SQLException e) {
            System.err.println("Error getting attempt count for topic from MySQL: " + e.getMessage());
        }
        return 0;
    }

    public synchronized void saveQuestions() {
        // No-op in MySQL persistence
    }

    public synchronized void saveAttempts() {
        // No-op in MySQL persistence
    }

    private QuizQuestion mapRowToQuestion(ResultSet rs) throws SQLException {
        QuizQuestion q = new QuizQuestion();
        q.setId(rs.getString("id"));
        q.setTopicId(rs.getString("topic_id"));
        q.setSubjectOrType(rs.getString("subject_or_type"));
        q.setSubjectId(rs.getString("subject_id"));
        q.setDifficulty(rs.getString("difficulty"));
        q.setQuestionType(rs.getString("question_type"));
        q.setQuestion(rs.getString("question"));
        String optionsJson = rs.getString("options");
        List<String> options = new ArrayList<>();
        if (optionsJson != null && !optionsJson.trim().isEmpty()) {
            try {
                List<Object> parsed = SimpleJson.parseArray(optionsJson);
                for (Object item : parsed) {
                    if (item != null) {
                        options.add(item.toString());
                    }
                }
            } catch (Exception e) {
                // Ignore parse error
            }
        }
        q.setOptions(options);
        q.setCorrectOptionIndex(rs.getInt("correct_option_index"));
        q.setExplanation(rs.getString("explanation"));
        return q;
    }
}
