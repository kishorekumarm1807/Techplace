Write-Host "Compiling TechPlace Core Java Backend with MySQL Connector..." -ForegroundColor Cyan
if (!(Test-Path "bin")) {
    New-Item -ItemType Directory -Path "bin" | Out-Null
}
javac -encoding UTF-8 -cp "lib/*" -d bin src/util/*.java src/model/*.java src/repository/*.java src/service/*.java src/service/quizbank/*.java src/controller/*.java src/Main.java
if ($LASTEXITCODE -eq 0) {
    Write-Host "Starting TechPlace Backend on http://localhost:8080..." -ForegroundColor Green
    java -cp "bin;lib/*" Main
} else {
    Write-Host "Compilation failed!" -ForegroundColor Red
}
