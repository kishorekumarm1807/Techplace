FROM eclipse-temurin:17-jdk

WORKDIR /app

COPY backend/lib ./backend/lib
COPY backend/src ./backend/src
COPY backend/data ./backend/data
COPY backend/schema.sql ./backend/schema.sql

WORKDIR /app/backend

RUN mkdir -p bin && javac -cp "lib/*" -d bin src/util/*.java src/model/*.java src/repository/*.java src/service/*.java src/controller/*.java src/Main.java

EXPOSE 8080

CMD ["java", "-cp", "bin:lib/*", "Main"]
