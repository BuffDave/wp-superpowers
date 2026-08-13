$ErrorActionPreference = "Stop"

# Install dependencies and build current assets.
& npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw "npm ci failed." }

& npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw "Build failed." }

# Prepare paths.
$source  = (Get-Location).Path
$stage   = Join-Path $env:TEMP "wp-superpowers-dist"
$plugin  = Join-Path $stage "wp-superpowers"
$archive = Join-Path $source "wp-superpowers.zip"
$distignore = Join-Path $source ".distignore"

if (-not (Test-Path $distignore)) {
	throw ".distignore not found. Run this script from the plugin root."
}

# Parse .distignore so local zips match the GitHub release workflow.
$excludeNames = [System.Collections.Generic.HashSet[string]]::new(
	[StringComparer]::OrdinalIgnoreCase
)
$excludeGlobs = New-Object System.Collections.Generic.List[string]

Get-Content $distignore | ForEach-Object {
	$line = $_.Trim()
	if (-not $line -or $line.StartsWith("#")) {
		return
	}

	if ($line.Contains("*") -or $line.Contains("?") -or $line.Contains("[")) {
		$excludeGlobs.Add($line.TrimStart("/")) | Out-Null
		return
	}

	[void]$excludeNames.Add($line.TrimStart("/").TrimEnd("/"))
}

# Never package a previous archive into a new one.
[void]$excludeNames.Add("wp-superpowers.zip")

# Create a clean distribution folder.
Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item $archive -Force -ErrorAction SilentlyContinue
New-Item $plugin -ItemType Directory -Force | Out-Null

Get-ChildItem $source -Force | Where-Object {
	$name = $_.Name
	if ($excludeNames.Contains($name)) {
		return $false
	}

	foreach ($glob in $excludeGlobs) {
		if ($name -like $glob) {
			return $false
		}
	}

	return $true
} | Copy-Item -Destination $plugin -Recurse -Force

# Remove source maps from the release (covers nested *.map matches).
Get-ChildItem $plugin -Recurse -Filter "*.map" | Remove-Item -Force

# Create a WordPress-compatible ZIP.
& tar.exe -a -c -f $archive -C $stage "wp-superpowers"
if ($LASTEXITCODE -ne 0) { throw "ZIP creation failed." }

Write-Host ""
Write-Host "Created successfully:" -ForegroundColor Green
Write-Host $archive
