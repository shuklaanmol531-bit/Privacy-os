# PRIVACY OS Deployment Script
# PowerShell script to deploy to multiple platforms

param(
    [ValidateSet("web-vercel", "web-netlify", "web-local", "android-eas", "ios-eas", "setup")]
    [string]$Target = "web-vercel",
    [switch]$Help
)

# Colors for output
$Colors = @{
    Success = "Green"
    Error   = "Red"
    Warning = "Yellow"
    Info    = "Cyan"
}

function Write-Status($message, $type = "Info") {
    $color = $Colors[$type]
    Write-Host "[$type] $message" -ForegroundColor $color
}

function Test-PrerequisiteCLI($name, $checkCommand) {
    try {
        $result = & $checkCommand 2>&1
        Write-Status "$name: ✓ Found" "Success"
        return $true
    }
    catch {
        Write-Status "$name: ✗ Not found" "Error"
        return $false
    }
}

function Show-Help {
    Write-Host @"
PRIVACY OS Deployment Script

Usage: .\deploy.ps1 -Target <target> [-Help]

Targets:
  setup              Initialize deployment environment (install EAS, Vercel, etc.)
  web-vercel         Deploy to Vercel (easiest web deployment)
  web-netlify        Deploy to Netlify
  web-local          Run locally on http://localhost:3000
  android-eas        Build Android APK with EAS
  ios-eas            Build iOS IPA with EAS (requires macOS)

Examples:
  .\deploy.ps1 -Target setup
  .\deploy.ps1 -Target web-vercel
  .\deploy.ps1 -Target android-eas
  .\deploy.ps1 -Help

Deployment Timeline:
  1. setup              (5 minutes)
  2. web-local          (5 minutes - test locally)
  3. web-vercel         (15 minutes - live web)
  4. android-eas        (30 minutes - build APK)
  5. ios-eas            (1 hour - build IPA, macOS only)

For detailed info, see DEPLOYMENT_GUIDE.md
"@
    exit 0
}

if ($Help) {
    Show-Help
}

Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║      PRIVACY OS DEPLOYMENT SCRIPT      ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Check prerequisites
Write-Status "Checking prerequisites..." "Info"
$nodeInstalled = Test-PrerequisiteCLI "Node.js" { node --version }
$npmInstalled = Test-PrerequisiteCLI "npm" { npm --version }

if (-not $nodeInstalled -or -not $npmInstalled) {
    Write-Status "Please install Node.js and npm from https://nodejs.org/" "Error"
    exit 1
}

# Navigate to project
$projectPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $projectPath
Write-Status "Project path: $projectPath" "Info"

# Check project is valid
if (-not (Test-Path "package.json")) {
    Write-Status "package.json not found. Are we in the right directory?" "Error"
    exit 1
}

Write-Status "Project: PRIVACY OS" "Success"

# Deploy based on target
switch ($Target) {
    "setup" {
        Write-Host "`n📦 Setting up deployment environment...`n" -ForegroundColor Cyan
        
        Write-Status "Installing dependencies..." "Info"
        npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Status "npm install failed" "Error"
            exit 1
        }
        Write-Status "npm install complete" "Success"
        
        Write-Status "Installing EAS CLI..." "Info"
        npm install -g eas-cli
        if ($LASTEXITCODE -ne 0) {
            Write-Status "EAS CLI installation failed" "Error"
            exit 1
        }
        Write-Status "EAS CLI installed" "Success"
        
        Write-Status "Installing Vercel CLI..." "Info"
        npm install -g vercel
        if ($LASTEXITCODE -ne 0) {
            Write-Status "Vercel CLI installation failed (optional)" "Warning"
        }
        else {
            Write-Status "Vercel CLI installed" "Success"
        }
        
        Write-Status "Installing Netlify CLI..." "Info"
        npm install -g netlify-cli
        if ($LASTEXITCODE -ne 0) {
            Write-Status "Netlify CLI installation failed (optional)" "Warning"
        }
        else {
            Write-Status "Netlify CLI installed" "Success"
        }
        
        Write-Host "`n✅ Setup complete!`n" -ForegroundColor Green
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "  1. Test locally:  .\deploy.ps1 -Target web-local" -ForegroundColor White
        Write-Host "  2. Deploy to web: .\deploy.ps1 -Target web-vercel" -ForegroundColor White
        Write-Host "  3. Build Android: .\deploy.ps1 -Target android-eas" -ForegroundColor White
        exit 0
    }
    
    "web-local" {
        Write-Host "`n🌐 Running app locally...`n" -ForegroundColor Cyan
        Write-Status "Building web app" "Info"
        npm run web
        exit 0
    }
    
    "web-vercel" {
        Write-Host "`n📤 Deploying to Vercel...`n" -ForegroundColor Cyan
        
        # Check if Vercel is installed
        $vercelInstalled = Test-PrerequisiteCLI "Vercel CLI" { vercel --version }
        if (-not $vercelInstalled) {
            Write-Status "Installing Vercel CLI..." "Info"
            npm install -g vercel
        }
        
        Write-Status "Building for web..." "Info"
        npm run build:web
        if ($LASTEXITCODE -ne 0) {
            Write-Status "Build failed" "Error"
            exit 1
        }
        
        Write-Status "Deploying to Vercel..." "Info"
        vercel --prod
        if ($LASTEXITCODE -ne 0) {
            Write-Status "Vercel deployment failed" "Error"
            Write-Status "You may need to: vercel login" "Warning"
            exit 1
        }
        
        Write-Host "`n✅ Deployed to Vercel!`n" -ForegroundColor Green
        exit 0
    }
    
    "web-netlify" {
        Write-Host "`n📤 Deploying to Netlify...`n" -ForegroundColor Cyan
        
        # Check if Netlify is installed
        $netlifyInstalled = Test-PrerequisiteCLI "Netlify CLI" { netlify --version }
        if (-not $netlifyInstalled) {
            Write-Status "Installing Netlify CLI..." "Info"
            npm install -g netlify-cli
        }
        
        Write-Status "Building for web..." "Info"
        npx expo export --platform web
        if ($LASTEXITCODE -ne 0) {
            Write-Status "Build failed" "Error"
            exit 1
        }
        
        Write-Status "Deploying to Netlify..." "Info"
        netlify deploy --prod --dir dist
        if ($LASTEXITCODE -ne 0) {
            Write-Status "Netlify deployment failed" "Error"
            Write-Status "You may need to: netlify login" "Warning"
            exit 1
        }
        
        Write-Host "`n✅ Deployed to Netlify!`n" -ForegroundColor Green
        exit 0
    }
    
    "android-eas" {
        Write-Host "`n🤖 Building Android with EAS...`n" -ForegroundColor Cyan
        
        # Check if EAS is installed
        $easInstalled = Test-PrerequisiteCLI "EAS CLI" { eas --version }
        if (-not $easInstalled) {
            Write-Status "Installing EAS CLI..." "Info"
            npm install -g eas-cli
        }
        
        Write-Status "Starting EAS build for Android..." "Info"
        Write-Host "`nNote: First build may take 10-15 minutes.`nYou can monitor progress at https://expo.dev" -ForegroundColor Yellow
        
        eas build --platform android --profile development
        
        if ($LASTEXITCODE -ne 0) {
            Write-Status "EAS build failed" "Error"
            Write-Status "You may need to: eas login" "Warning"
            exit 1
        }
        
        Write-Host "`n✅ Android build started!`n" -ForegroundColor Green
        Write-Host "Monitor your build at: https://expo.dev" -ForegroundColor Cyan
        exit 0
    }
    
    "ios-eas" {
        Write-Host "`n🍎 Building iOS with EAS...`n" -ForegroundColor Cyan
        
        # Check if on macOS
        if ($PSVersionTable.Platform -ne "Unix") {
            Write-Status "iOS builds require macOS" "Error"
            Write-Status "You can still test with Android" "Info"
            exit 1
        }
        
        # Check if EAS is installed
        $easInstalled = Test-PrerequisiteCLI "EAS CLI" { eas --version }
        if (-not $easInstalled) {
            Write-Status "Installing EAS CLI..." "Info"
            npm install -g eas-cli
        }
        
        Write-Status "Starting EAS build for iOS..." "Info"
        Write-Host "`nNote: Requires Apple Developer Account ($99/year)`nFirst build may take 15-20 minutes." -ForegroundColor Yellow
        
        eas build --platform ios --profile production
        
        if ($LASTEXITCODE -ne 0) {
            Write-Status "EAS build failed" "Error"
            exit 1
        }
        
        Write-Host "`n✅ iOS build started!`n" -ForegroundColor Green
        Write-Host "Monitor your build at: https://expo.dev" -ForegroundColor Cyan
        exit 0
    }
    
    default {
        Write-Status "Unknown target: $Target" "Error"
        Write-Host "`nRun: .\deploy.ps1 -Help`n" -ForegroundColor Yellow
        exit 1
    }
}

Pop-Location
