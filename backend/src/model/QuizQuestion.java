package model;

import java.util.*;

public class QuizQuestion {
    private String id;
    private String topicId;
    private String subjectOrType; // "core_cs" or "aptitude"
    private String subjectId;     // e.g. "dbms", "os", "java", "aptitude"
    private String difficulty;    // "Easy", "Medium", "Hard"
    private String questionType;  // "conceptual", "code-output", "SQL-query", "scenario-based"
    private String question;
    private List<String> options = new ArrayList<>();
    private int correctOptionIndex;
    private String explanation;

    public QuizQuestion() {
        this.difficulty = "Medium";
        this.questionType = "conceptual";
        this.subjectId = "";
    }

    public QuizQuestion(String id, String topicId, String subjectOrType, String question, List<String> options, int correctOptionIndex, String explanation) {
        this(id, topicId, subjectOrType, "", "Medium", "conceptual", question, options, correctOptionIndex, explanation);
    }

    public QuizQuestion(String id, String topicId, String subjectOrType, String subjectId, String difficulty, String questionType,
                        String question, List<String> options, int correctOptionIndex, String explanation) {
        this.id = id;
        this.topicId = topicId;
        this.subjectOrType = subjectOrType;
        this.subjectId = subjectId != null ? subjectId : "";
        this.difficulty = normalizeDifficulty(difficulty);
        this.questionType = questionType != null && !questionType.isBlank() ? questionType : "conceptual";
        this.question = question;
        this.options = options != null ? new ArrayList<>(options) : new ArrayList<>();
        this.correctOptionIndex = correctOptionIndex;
        this.explanation = explanation;
    }

    public static String normalizeDifficulty(String raw) {
        if (raw == null) return "Medium";
        String lower = raw.trim().toLowerCase();
        if ("easy".equals(lower)) return "Easy";
        if ("hard".equals(lower)) return "Hard";
        return "Medium";
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTopicId() { return topicId; }
    public void setTopicId(String topicId) { this.topicId = topicId; }

    public String getSubjectOrType() { return subjectOrType; }
    public void setSubjectOrType(String subjectOrType) { this.subjectOrType = subjectOrType; }

    public String getSubjectId() { return subjectId; }
    public void setSubjectId(String subjectId) { this.subjectId = subjectId != null ? subjectId : ""; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = normalizeDifficulty(difficulty); }

    public String getQuestionType() { return questionType; }
    public void setQuestionType(String questionType) { this.questionType = questionType != null && !questionType.isBlank() ? questionType : "conceptual"; }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public List<String> getOptions() { return options; }
    public void setOptions(List<String> options) { this.options = options; }

    public int getCorrectOptionIndex() { return correctOptionIndex; }
    public void setCorrectOptionIndex(int correctOptionIndex) { this.correctOptionIndex = correctOptionIndex; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public Map<String, Object> toMap(boolean includeAnswer) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", id);
        map.put("topicId", topicId);
        map.put("subjectOrType", subjectOrType);
        map.put("subjectId", subjectId != null ? subjectId : "");
        map.put("difficulty", difficulty != null ? difficulty : "Medium");
        map.put("questionType", questionType != null ? questionType : "conceptual");
        map.put("question", question);
        map.put("options", options);
        if (includeAnswer) {
            map.put("correctOptionIndex", correctOptionIndex);
            map.put("explanation", explanation != null ? explanation : "");
        }
        return map;
    }

    @SuppressWarnings("unchecked")
    public static QuizQuestion fromMap(Map<String, Object> map) {
        QuizQuestion q = new QuizQuestion();
        q.id = (String) map.get("id");
        q.topicId = (String) map.get("topicId");
        q.subjectOrType = (String) map.get("subjectOrType");
        q.setSubjectId((String) map.get("subjectId"));
        q.setDifficulty((String) map.get("difficulty"));
        q.setQuestionType((String) map.get("questionType"));
        q.question = (String) map.get("question");
        if (map.get("options") instanceof List) {
            q.options = (List<String>) map.get("options");
        }
        if (map.get("correctOptionIndex") instanceof Number) {
            q.correctOptionIndex = ((Number) map.get("correctOptionIndex")).intValue();
        }
        q.explanation = (String) map.get("explanation");
        return q;
    }
}
