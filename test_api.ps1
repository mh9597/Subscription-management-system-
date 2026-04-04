$ErrorActionPreference = "SilentlyContinue"

function req($method, $url, $body=$null, $hdrs=$null) {
    try {
        $p = @{ Uri=$url; Method=$method; UseBasicParsing=$true }
        if ($body) { $p.Body=$body; $p.ContentType="application/json" }
        if ($hdrs) { $p.Headers=$hdrs }
        $r = Invoke-WebRequest @p
        return @{ code=[int]$r.StatusCode; json=($r.Content | ConvertFrom-Json); raw=$r.Content }
    } catch {
        $code = [int]$_.Exception.Response.StatusCode
        $raw = try { $_.ErrorDetails.Message } catch { "" }
        return @{ code=$code; json=$null; raw=$raw }
    }
}

$lines = New-Object System.Collections.ArrayList
$passed = 0; $total = 0

function chk($label, $code, $expect) {
    $script:total++
    $ok = ($code -eq $expect)
    if ($ok) { $script:passed++ }
    $icon = if ($ok) { "PASS" } else { "FAIL" }
    $msg = "[{0}]  {1,-44}  got:{2}  exp:{3}" -f $icon, $label, $code, $expect
    [void]$script:lines.Add($msg)
}

# Step 1 — fresh signup with timestamp email
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$email = "subtest" + $ts + "@test.com"
$signupBody = '{"name":"Test User","email":"' + $email + '","password":"test123"}'

$su = req POST "http://localhost:5000/api/auth/signup" $signupBody
$token = $su.json.data.token
$uid   = $su.json.data.user.id
$h = @{ Authorization = "Bearer $token" }

chk "POST /api/auth/signup" $su.code 201

# Login correct
$li = req POST "http://localhost:5000/api/auth/login" ('{"email":"' + $email + '","password":"test123"}')
chk "POST /api/auth/login (correct)" $li.code 200

# Login wrong password
$lw = req POST "http://localhost:5000/api/auth/login" ('{"email":"' + $email + '","password":"WRONG"}')
chk "POST /api/auth/login (wrong pwd)" $lw.code 401

# Public routes
$r = req GET "http://localhost:5000/api/health"
chk "GET  /api/health" $r.code 200

$r = req GET "http://localhost:5000/api/products"
chk "GET  /api/products (public)" $r.code 200

$r = req GET "http://localhost:5000/api/plans"
chk "GET  /api/plans (public)" $r.code 200

# Auth guard — no token on protected route
$r = req GET "http://localhost:5000/api/subscriptions"
chk "GET  /api/subscriptions (no token→401)" $r.code 401

# POST product
$r = req POST "http://localhost:5000/api/products" '{"name":"Test Plan","type":"Digital","salesPrice":999,"costPrice":500}' $h
chk "POST /api/products" $r.code 201
$productId = [string]$r.json.data.id

# PUT product
$r = req PUT ("http://localhost:5000/api/products/" + $productId) '{"name":"Updated Plan","salesPrice":1099}' $h
chk "PUT  /api/products/:id" $r.code 200

# DELETE product
$r = req DELETE ("http://localhost:5000/api/products/" + $productId) $null $h
chk "DELETE /api/products/:id" $r.code 200

# POST plan
$r = req POST "http://localhost:5000/api/plans" '{"name":"Starter","price":599,"billingPeriod":"Monthly","startDate":"2025-01-01","endDate":"2025-12-31"}' $h
chk "POST /api/plans" $r.code 201
$planId = [string]$r.json.data.id

# POST subscription
$subJson = '{"userId":"' + $uid + '","planId":"' + $planId + '","startDate":"2025-01-01","endDate":"2025-12-31"}'
$r = req POST "http://localhost:5000/api/subscriptions" $subJson $h
chk "POST /api/subscriptions" $r.code 201

# GET subscriptions
$r = req GET "http://localhost:5000/api/subscriptions" $null $h
chk "GET  /api/subscriptions" $r.code 200

# GET invoices
$r = req GET "http://localhost:5000/api/invoices" $null $h
chk "GET  /api/invoices" $r.code 200

# POST payment — no real invoice yet, 404 = correct behavior
$r = req POST "http://localhost:5000/api/payments" '{"invoiceId":"00000000-0000-0000-0000-000000000000","amount":599,"method":"card"}' $h
chk "POST /api/payments (no invoice->404)" $r.code 404

# Output
$sep = "=" * 58
$sep | Out-File $PSScriptRoot\test_results.txt
"      SUBTRACK — PHASE 5 API TEST RESULTS" | Out-File $PSScriptRoot\test_results.txt -Append
$sep | Out-File $PSScriptRoot\test_results.txt -Append
foreach ($l in $lines) { $l | Out-File $PSScriptRoot\test_results.txt -Append }
$sep | Out-File $PSScriptRoot\test_results.txt -Append
("SUMMARY:  " + $passed + "/" + $total + " endpoints PASSING") | Out-File $PSScriptRoot\test_results.txt -Append
$sep | Out-File $PSScriptRoot\test_results.txt -Append

Get-Content $PSScriptRoot\test_results.txt
