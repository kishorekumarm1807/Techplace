package util;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.HashMap;
import java.util.Map;

public class DatabaseConnection {
    private static String host = "localhost";
    private static int port = 3306;
    private static String dbName = "techplace";
    private static String user = "root";
    private static String password = "";
    private static boolean initialized = false;

    static {
        loadConfiguration();
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            System.err.println("MySQL JDBC Driver not found on classpath: " + e.getMessage());
        }
    }

    private static void loadConfiguration() {
        // 1. Try reading from .env files
        Map<String, String> envMap = new HashMap<>();
        String[] potentialPaths = {
            ".env",
            "backend/.env",
            "../.env",
            "backend/src/.env"
        };

        for (String p : potentialPaths) {
            File f = new File(p);
            if (f.exists() && f.isFile()) {
                try (BufferedReader reader = new BufferedReader(new FileReader(f))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        line = line.trim();
                        if (line.isEmpty() || line.startsWith("#")) continue;
                        int eqIdx = line.indexOf('=');
                        if (eqIdx > 0) {
                            String k = line.substring(0, eqIdx).trim();
                            String v = line.substring(eqIdx + 1).trim();
                            if ((v.startsWith("\"") && v.endsWith("\"")) || (v.startsWith("'") && v.endsWith("'"))) {
                                v = v.substring(1, v.length() - 1);
                            }
                            envMap.put(k, v);
                        }
                    }
                    break;
                } catch (Exception ignored) {}
            }
        }

        // 2. Read from System Environment with fallback to .env and defaults
        host = getVal("DB_HOST", envMap, "localhost");
        String portStr = getVal("DB_PORT", envMap, "3306");
        try {
            port = Integer.parseInt(portStr);
        } catch (NumberFormatException e) {
            port = 3306;
        }
        dbName = getVal("DB_NAME", envMap, "techplace");
        user = getVal("DB_USER", envMap, "root");
        password = getVal("DB_PASSWORD", envMap, "");
    }

    private static String getVal(String key, Map<String, String> envMap, String def) {
        String sysVal = System.getenv(key);
        if (sysVal != null && !sysVal.isBlank()) return sysVal.trim();
        String fileVal = envMap.get(key);
        if (fileVal != null && !fileVal.isBlank()) return fileVal.trim();
        return def;
    }

    public static Connection getConnection() throws SQLException {
       String url = "jdbc:mysql://" + host + ":" + port + "/" + dbName
        + "?sslMode=VERIFY_IDENTITY&serverTimezone=UTC&characterEncoding=UTF-8";
               "?sslMode=VERIFY_IDENTITY&serverTimezone=UTC&characterEncoding=UTF-8";
        return DriverManager.getConnection(url, user, password);
    }

    public static synchronized void initializeDatabase() {
        if (initialized) return;
        try {
            // First connect without database to ensure database exists
            String serverUrl = "jdbc:mysql://" + host + ":" + port + "/?sslMode=VERIFY_IDENTITY&serverTimezone=UTC";
            try (Connection conn = DriverManager.getConnection(serverUrl, user, password);
                 Statement stmt = conn.createStatement()) {
                stmt.executeUpdate("CREATE DATABASE IF NOT EXISTS " + dbName + " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            }

            // Now connect to techplace database and ensure tables exist
            try (Connection conn = getConnection();
                 Statement stmt = conn.createStatement()) {

                // 1. users table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS users (
                        id VARCHAR(50) PRIMARY KEY,
                        username VARCHAR(100) NOT NULL UNIQUE,
                        password VARCHAR(255) NOT NULL,
                        name VARCHAR(150) NOT NULL,
                        college VARCHAR(200) DEFAULT '',
                        target_role VARCHAR(100) DEFAULT 'Software Engineer',
                        graduation_year VARCHAR(20) DEFAULT '2027',
                        created_at BIGINT NOT NULL
                    ) ENGINE=InnoDB
                """);

                // 2. dsa_problems table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS dsa_problems (
                        id VARCHAR(50) PRIMARY KEY,
                        user_id VARCHAR(50) NOT NULL,
                        name VARCHAR(200) NOT NULL,
                        category VARCHAR(100) NOT NULL,
                        difficulty VARCHAR(20) NOT NULL,
                        platform VARCHAR(100) NOT NULL,
                        notes TEXT,
                        status VARCHAR(50) DEFAULT 'Completed',
                        date_practiced VARCHAR(20) DEFAULT '',
                        solved_at BIGINT NOT NULL,
                        CONSTRAINT fk_dsa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                        INDEX idx_dsa_user (user_id),
                        INDEX idx_dsa_category (category)
                    ) ENGINE=InnoDB
                """);

                // 3. core_cs_progress table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS core_cs_progress (
                        user_id VARCHAR(50) NOT NULL,
                        topic_id VARCHAR(100) NOT NULL,
                        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        PRIMARY KEY (user_id, topic_id),
                        CONSTRAINT fk_core_cs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                    ) ENGINE=InnoDB
                """);

                // 4. aptitude_progress table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS aptitude_progress (
                        user_id VARCHAR(50) NOT NULL,
                        topic_id VARCHAR(100) NOT NULL,
                        problems_solved INT NOT NULL DEFAULT 0,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                        PRIMARY KEY (user_id, topic_id),
                        CONSTRAINT fk_apt_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                    ) ENGINE=InnoDB
                """);

                // 5. aptitude_problems table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS aptitude_problems (
                        id VARCHAR(50) PRIMARY KEY,
                        user_id VARCHAR(50) NOT NULL,
                        title VARCHAR(255) NOT NULL,
                        topic VARCHAR(100) NOT NULL,
                        difficulty VARCHAR(20) NOT NULL DEFAULT 'Medium',
                        platform VARCHAR(100) NOT NULL DEFAULT 'IndiaBIX',
                        notes TEXT,
                        date_practiced VARCHAR(20) DEFAULT '',
                        status VARCHAR(50) DEFAULT 'Completed',
                        created_at BIGINT NOT NULL,
                        CONSTRAINT fk_apt_problem_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                        INDEX idx_apt_user (user_id),
                        INDEX idx_apt_topic (topic)
                    ) ENGINE=InnoDB
                """);

                // 6. quiz_questions table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS quiz_questions (
                        id VARCHAR(50) PRIMARY KEY,
                        topic_id VARCHAR(100) NOT NULL,
                        subject_or_type VARCHAR(50) NOT NULL,
                        subject_id VARCHAR(50) DEFAULT '',
                        difficulty VARCHAR(20) DEFAULT 'Medium',
                        question_type VARCHAR(40) DEFAULT 'conceptual',
                        question TEXT NOT NULL,
                        options TEXT NOT NULL,
                        correct_option_index INT NOT NULL,
                        explanation TEXT,
                        INDEX idx_quiz_topic (topic_id),
                        INDEX idx_quiz_type (subject_or_type),
                        INDEX idx_quiz_subject (subject_id),
                        INDEX idx_quiz_difficulty (difficulty)
                    ) ENGINE=InnoDB
                """);

                // 7. quiz_attempts table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS quiz_attempts (
                        id VARCHAR(50) PRIMARY KEY,
                        user_id VARCHAR(50) NOT NULL,
                        topic_id VARCHAR(100) NOT NULL,
                        topic_name VARCHAR(200) NOT NULL,
                        type VARCHAR(50) NOT NULL,
                        subject_id VARCHAR(50) DEFAULT '',
                        difficulty VARCHAR(20) DEFAULT 'ALL',
                        score INT NOT NULL,
                        incorrect_count INT DEFAULT 0,
                        total_questions INT NOT NULL,
                        attempt_number INT NOT NULL,
                        details_json MEDIUMTEXT,
                        timestamp BIGINT NOT NULL,
                        CONSTRAINT fk_quiz_attempt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                        INDEX idx_attempt_user (user_id)
                    ) ENGINE=InnoDB
                """);

                // 8. study_activities table
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS study_activities (
                        id VARCHAR(50) PRIMARY KEY,
                        user_id VARCHAR(50) NOT NULL,
                        date VARCHAR(20) NOT NULL,
                        type VARCHAR(50) NOT NULL,
                        title VARCHAR(255) NOT NULL,
                        description TEXT,
                        timestamp BIGINT NOT NULL,
                        CONSTRAINT fk_study_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                        INDEX idx_activity_user (user_id),
                        INDEX idx_activity_date (date)
                    ) ENGINE=InnoDB
                """);

                // Schema evolution migrations (safe addition of columns if missing)
                try {
                    stmt.executeUpdate("ALTER TABLE users ADD COLUMN login_count INT DEFAULT 1");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_questions ADD COLUMN category VARCHAR(100) DEFAULT 'Quantitative Aptitude'");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_questions ADD COLUMN difficulty VARCHAR(20) DEFAULT 'Medium'");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_questions ADD COLUMN subject_id VARCHAR(50) DEFAULT ''");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_questions ADD COLUMN question_type VARCHAR(40) DEFAULT 'conceptual'");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_attempts ADD COLUMN subject_id VARCHAR(50) DEFAULT ''");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_attempts ADD COLUMN difficulty VARCHAR(20) DEFAULT 'ALL'");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_attempts ADD COLUMN incorrect_count INT DEFAULT 0");
                } catch (SQLException ignored) {}

                try {
                    stmt.executeUpdate("ALTER TABLE quiz_attempts ADD COLUMN details_json MEDIUMTEXT");
                } catch (SQLException ignored) {}

                String[] userMigrations = {
                        "ALTER TABLE users ADD COLUMN email VARCHAR(200) DEFAULT ''",
                        "ALTER TABLE users ADD COLUMN course VARCHAR(150) DEFAULT ''",
                        "ALTER TABLE users ADD COLUMN department VARCHAR(150) DEFAULT ''",
                        "ALTER TABLE users ADD COLUMN study_year VARCHAR(50) DEFAULT ''",
                        "ALTER TABLE users ADD COLUMN github_url VARCHAR(300) DEFAULT ''",
                        "ALTER TABLE users ADD COLUMN linkedin_url VARCHAR(300) DEFAULT ''",
                        "ALTER TABLE users ADD COLUMN bio TEXT",
                        "ALTER TABLE users ADD COLUMN avatar_url MEDIUMTEXT"
                };
                for (String alterSql : userMigrations) {
                    try {
                        stmt.executeUpdate(alterSql);
                    } catch (SQLException ignored) {}
                }

                try {
                    stmt.executeUpdate("ALTER TABLE dsa_problems ADD COLUMN subtopic VARCHAR(150) DEFAULT ''");
                } catch (SQLException ignored) {}

                // Ensure case-insensitive UNIQUE index on users.username exists
                try (java.sql.ResultSet idxRs = stmt.executeQuery("SHOW INDEX FROM users WHERE Column_name = 'username' AND Non_unique = 0")) {
                    if (!idxRs.next()) {
                        stmt.executeUpdate("ALTER TABLE users ADD UNIQUE INDEX uk_users_username (username)");
                    }
                } catch (SQLException ignored) {}

                // 9. Persistent user preferences for optional Hard practice decisions (Coding & Aptitude)
                stmt.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS recommendation_preferences (
                        user_id VARCHAR(50) NOT NULL,
                        scope VARCHAR(30) NOT NULL,
                        item_key VARCHAR(150) NOT NULL,
                        choice VARCHAR(30) NOT NULL,
                        updated_at BIGINT NOT NULL,
                        PRIMARY KEY (user_id, scope, item_key),
                        CONSTRAINT fk_rec_pref_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                    ) ENGINE=InnoDB
                """);

                try {
                    stmt.executeUpdate(
                        "UPDATE users SET target_role = 'Software Development Engineer' " +
                        "WHERE target_role IS NULL OR target_role = '' OR target_role = 'Software Engineer'"
                    );
                } catch (SQLException ignored) {}
            }
            initialized = true;
            System.out.println("TechPlace MySQL schema initialized successfully (Database: " + dbName + ").");
        } catch (SQLException e) {
            System.err.println("Database initialization failed: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public static String getDbName() { return dbName; }
    public static String getHost() { return host; }
    public static int getPort() { return port; }
    public static String getUser() { return user; }
}
