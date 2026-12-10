package util;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

public class PasswordMigration {

    private static class UserPassword {
        String id;
String password;

UserPassword(String id, String password) {
    this.id = id;
    this.password = password;
}
    }

    public static void main(String[] args) {

        List<UserPassword> users = new ArrayList<>();

        try (Connection conn = DatabaseConnection.getConnection()) {

            conn.setAutoCommit(false);

            // Fetch existing passwords
            try (PreparedStatement selectStmt =
                    conn.prepareStatement("SELECT id, password FROM users");
                 ResultSet rs = selectStmt.executeQuery()) {

                while (rs.next()) {
                    users.add(new UserPassword(
                            rs.getString("id"),
                            rs.getString("password")
                    ));
                }
            }

            int converted = 0;
            int skipped = 0;

            // Prepare password update query
            try (PreparedStatement updateStmt =
                    conn.prepareStatement("UPDATE users SET password = ? WHERE id = ?")) {

                for (UserPassword user : users) {

                    if (user.password == null || user.password.isEmpty()) {
                        skipped++;
                        continue;
                    }

                    // Skip passwords that are already BCrypt hashed
                    if (PasswordUtil.isHashed(user.password)) {
                        skipped++;
                        continue;
                    }

                    String hashedPassword =
                            PasswordUtil.hashPassword(user.password);

                    updateStmt.setString(1, hashedPassword);
                  updateStmt.setString(2, user.id);
                    updateStmt.executeUpdate();

                    converted++;
                }
            }

            conn.commit();

            System.out.println("================================");
            System.out.println("PASSWORD MIGRATION COMPLETED");
            System.out.println("================================");
            System.out.println("Passwords converted: " + converted);
            System.out.println("Passwords skipped: " + skipped);
            System.out.println("================================");

        } catch (Exception e) {

            System.err.println("Password migration failed!");
            e.printStackTrace();
        }
    }
}