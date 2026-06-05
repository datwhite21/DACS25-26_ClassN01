# Script to build and run the Spring Boot Backend using portable Maven and Java 21 JDK
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue" # Disable progress bar to speed up downloads

# 1. Set up Java Environment pointing to Antigravity IDE bundled Java 21 JDK
$JdkPath = "C:\Users\ADMIN\.antigravity-ide\extensions\redhat.java-1.54.0-win32-x64\jre\21.0.10-win32-x86_64"
if (Test-Path $JdkPath) {
    Write-Host "[INFO] Configuring JAVA_HOME using IDE JDK 21..." -ForegroundColor Green
    $env:JAVA_HOME = $JdkPath
    $env:PATH = "$JdkPath\bin;" + $env:PATH
} else {
    Write-Host "[WARNING] IDE JDK 21 not found. Using system default Java." -ForegroundColor Yellow
}

# Print Java version for verification
java -version

# 2. Check for Maven in system PATH by trying to run it
$MvnCmd = "mvn.cmd"
$HasSystemMvn = $false
try {
    & mvn.cmd -v *>$null
    $HasSystemMvn = $true
    Write-Host "[INFO] System Maven found." -ForegroundColor Green
} catch {
    # Not found or failed to execute
}

# 3. Setup portable Maven if not in PATH
$PortableMvnDir = Join-Path $PSScriptRoot "maven"
$PortableMvnBin = Join-Path $PortableMvnDir "apache-maven-3.9.6\bin\mvn.cmd"

if (-not $HasSystemMvn) {
    if (Test-Path $PortableMvnBin) {
        Write-Host "[INFO] Using existing portable Maven..." -ForegroundColor Green
        $MvnCmd = $PortableMvnBin
    } else {
        Write-Host "[INFO] Maven not found. Downloading portable Maven..." -ForegroundColor Cyan
        
        # Clean any partial downloads
        if (Test-Path $PortableMvnDir) {
            Remove-Item $PortableMvnDir -Recurse -Force -ErrorAction SilentlyContinue
        }
        New-Item -ItemType Directory -Force -Path $PortableMvnDir | Out-Null
        
        $ZipPath = Join-Path $PortableMvnDir "maven.zip"
        $DownloadUrl = "https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip"
        
        Write-Host "-> Downloading Maven from: $DownloadUrl" -ForegroundColor Gray
        Invoke-WebRequest -Uri $DownloadUrl -OutFile $ZipPath
        
        Write-Host "-> Unzipping Maven..." -ForegroundColor Gray
        Expand-Archive -Path $ZipPath -DestinationPath $PortableMvnDir -Force
        
        Write-Host "-> Cleaning temporary files..." -ForegroundColor Gray
        Remove-Item $ZipPath -Force
        
        Write-Host "[INFO] Portable Maven downloaded and configured successfully." -ForegroundColor Green
        $MvnCmd = $PortableMvnBin
    }
}

# 4. Start Spring Boot Backend
Write-Host "[INFO] Launching Spring Boot Backend..." -ForegroundColor Green
& $MvnCmd clean spring-boot:run
