$ErrorActionPreference = 'Stop'
$target = Join-Path $PSScriptRoot '.env'
if (Test-Path -LiteralPath $target) {
    throw 'File .env sudah ada. Edit file tersebut jika credential perlu diperbarui.'
}

$uri = Read-Host 'Supabase Session pooler URI (gunakan placeholder [YOUR-PASSWORD])'
if (-not $uri.Contains('[YOUR-PASSWORD]') -and -not $uri.Contains('[YOUR-DATABASE-PASSWORD]')) {
    throw 'Salin URI dengan placeholder password dari Supabase Connect.'
}

try {
    $password = [System.Net.NetworkCredential]::new('', (Read-Host 'Supabase database password' -AsSecureString)).Password
    $apiKey = [System.Net.NetworkCredential]::new('', (Read-Host 'Gemini API key' -AsSecureString)).Password.Trim()
    if ([string]::IsNullOrEmpty($password) -or [string]::IsNullOrWhiteSpace($apiKey)) { throw 'Credential tidak boleh kosong.' }
    $encoded = [uri]::EscapeDataString($password)
    $databaseUrl = $uri.Replace('[YOUR-PASSWORD]', $encoded).Replace('[YOUR-DATABASE-PASSWORD]', $encoded)
    if ($databaseUrl -notmatch '^postgres(?:ql)?://' -or $databaseUrl -match '[\r\n]' -or $apiKey -match '[\r\n]') { throw 'Format credential tidak valid.' }

    # Single-quoted Compose .env values are literal, including $ and encoded password characters.
    $lines = @(
        "DATABASE_URL='$($databaseUrl.Replace("'", "\'"))'"
        "GEMINI_API_KEY='$($apiKey.Replace("'", "\'"))'"
        'FRONTEND_PORT=3000'
    )
    [System.IO.File]::WriteAllLines($target, $lines, [System.Text.UTF8Encoding]::new($false))
    Write-Host '.env sudah dibuat. Jalankan docker compose up --build -d dari folder project.'
} finally {
    Remove-Variable password, apiKey, encoded, databaseUrl, lines -ErrorAction SilentlyContinue
}
