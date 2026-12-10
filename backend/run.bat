@echo off
echo Compiling TechPlace Core Java Backend with MySQL Connector...
if not exist bin mkdir bin
javac --release 21 -encoding UTF-8 -cp "lib/*" -d bin src/util/*.java src/model/*.java src/repository/*.java src/service/*.java src/service/quizbank/*.java src/controller/*.java src/Main.java
if %ERRORLEVEL% equ 0 (
    echo Starting TechPlace Backend on http://localhost:8080...
    java -cp "bin;lib/*" Main
) else (
    echo Compilation failed!
)
