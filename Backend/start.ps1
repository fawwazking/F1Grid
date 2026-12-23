$ErrorActionPreference = 'Stop'
$previousDatabaseUrl = $env:DATABASE_URL
$previousGeminiKey = $env:GEMINI_API_KEY

try {
    if (-not $env:DATABASE_URL) {
        $uri = Read-Host 'Paste Supabase Session pooler URI with [YOUR-PASSWORD] placeholder'
        $securePassword = Read-Host 'Supabase database password' -AsSecureString
        $password = [System.Net.NetworkCredential]::new('', $securePassword).Password
        $encoded = [uri]::EscapeDataString($password)
        if ($uri.Contains('[YOUR-PASSWORD]')) {
            $env:DATABASE_URL = $uri.Replace('[YOUR-PASSWORD]', $encoded)
        } elseif ($uri.Contains('[YOUR-DATABASE-PASSWORD]')) {
            $env:DATABASE_URL = $uri.Replace('[YOUR-DATABASE-PASSWORD]', $encoded)
        } else {
            throw 'Use the URI from Supabase Connect with its database password placeholder.'
        }
    }
    if (-not $env:GEMINI_API_KEY) {
        $secureKey = Read-Host 'Gemini API key' -AsSecureString
        $env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new('', $secureKey).Password
    }
    Push-Location -LiteralPath $PSScriptRoot
    try {
        go run .
        if ($LASTEXITCODE -ne 0) { throw 'Backend stopped with an error.' }
    } finally {
        Pop-Location
    }
} finally {
    $env:DATABASE_URL = $previousDatabaseUrl
    $env:GEMINI_API_KEY = $previousGeminiKey
    Remove-Variable password, encoded, securePassword, secureKey -ErrorAction SilentlyContinue
}
