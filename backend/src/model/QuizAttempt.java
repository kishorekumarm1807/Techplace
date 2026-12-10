package model;

import java.util.HashMap;
import java.util.Map;

public class QuizAttempt {
    private String id;
    private String userId;
    private String topicId;
    private String topicName;
    private String type; // "core_cs" or "aptitude"
    private String subjectId;
    private String difficulty;
    private int score;
    private int incorrectCount;
    private int totalQuestions;
    private int attemptNumber;
    private String detailsJson;
    private long timestamp;

    public QuizAttempt() {
        this.subjectId = "";
        this.difficulty = "ALL";
    }

    public QuizAttempt(String id, String userId, String topicId, String topicName, String type, int score, int totalQuestions, int attemptNumber) {
        this(id, userId, topicId, topicName, type, "", "ALL", score, Math.max(0, totalQuestions - score), totalQuestions, attemptNumber, "");
    }

    public QuizAttempt(String id, String userId, String topicId, String topicName, String type,
                       String subjectId, String difficulty, int score, int incorrectCount,
                       int totalQuestions, int attemptNumber, String detailsJson) {
        this.id = id;
        this.userId = userId;
        this.topicId = topicId;
        this.topicName = topicName;
        this.type = type;
        this.subjectId = subjectId != null ? subjectId : "";
        this.difficulty = difficulty != null && !difficulty.isBlank() ? difficulty : "ALL";
        this.score = score;
        this.incorrectCount = Math.max(0, incorrectCount);
        this.totalQuestions = totalQuestions;
        this.attemptNumber = attemptNumber;
        this.detailsJson = detailsJson != null ? detailsJson : "";
        this.timestamp = System.currentTimeMillis();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getTopicId() { return topicId; }
    public void setTopicId(String topicId) { this.topicId = topicId; }

    public String getTopicName() { return topicName; }
    public void setTopicName(String topicName) { this.topicName = topicName; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getSubjectId() { return subjectId; }
    public void setSubjectId(String subjectId) { this.subjectId = subjectId != null ? subjectId : ""; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty != null && !difficulty.isBlank() ? difficulty : "ALL"; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public int getIncorrectCount() { return incorrectCount; }
    public void setIncorrectCount(int incorrectCount) { this.incorrectCount = Math.max(0, incorrectCount); }

    public int getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(int totalQuestions) { this.totalQuestions = totalQuestions; }

    public int getAttemptNumber() { return attemptNumber; }
    public void setAttemptNumber(int attemptNumber) { this.attemptNumber = attemptNumber; }

    public String getDetailsJson() { return detailsJson; }
    public void setDetailsJson(String detailsJson) { this.detailsJson = detailsJson != null ? detailsJson : ""; }

    public long getTimestamp() { return timestamp; }
    public void setTimestamp(long timestamp) { this.timestamp = timestamp; }

    public Map<String, Object> toMap() {
        Map<String, Object> map = new HashMap<>();
        map.put("id", id);
        map.put("userId", userId);
        map.put("topicId", topicId);
        map.put("topicName", topicName);
        map.put("type", type);
        map.put("subjectId", subjectId != null ? subjectId : "");
        map.put("difficulty", difficulty != null ? difficulty : "ALL");
        map.put("score", score);
        map.put("incorrectCount", incorrectCount > 0 || totalQuestions == score ? incorrectCount : Math.max(0, totalQuestions - score));
        map.put("totalQuestions", totalQuestions);
        map.put("percentage", totalQuestions > 0 ? Math.round(((double) score / totalQuestions) * 100) : 0);
        map.put("attemptNumber", attemptNumber);
        map.put("timestamp", timestamp);
        return map;
    }

    public static QuizAttempt fromMap(Map<String, Object> map) {
        QuizAttempt a = new QuizAttempt();
        a.id = (String) map.get("id");
        a.userId = (String) map.get("userId");
        a.topicId = (String) map.get("topicId");
        a.topicName = (String) map.get("topicName");
        a.type = (String) map.get("type");
        a.setSubjectId((String) map.get("subjectId"));
        a.setDifficulty((String) map.get("difficulty"));
        if (map.get("score") instanceof Number) {
            a.score = ((Number) map.get("score")).intValue();
        }
        if (map.get("totalQuestions") instanceof Number) {
            a.totalQuestions = ((Number) map.get("totalQuestions")).intValue();
        }
        if (map.get("incorrectCount") instanceof Number) {
            a.incorrectCount = ((Number) map.get("incorrectCount")).intValue();
        } else {
            a.incorrectCount = Math.max(0, a.totalQuestions - a.score);
        }
        if (map.get("attemptNumber") instanceof Number) {
            a.attemptNumber = ((Number) map.get("attemptNumber")).intValue();
        }
        if (map.get("timestamp") instanceof Number) {
            a.timestamp = ((Number) map.get("timestamp")).longValue();
        } else {
            a.timestamp = System.currentTimeMillis();
        }
        return a;
    }
}
