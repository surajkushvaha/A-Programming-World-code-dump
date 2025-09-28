# Step 1: Get current WSL IP
$wslIP = wsl hostname -I | Out-String
$wslIP = $wslIP.Trim().Split(" ")[0]

# Step 2: Remove old proxy rule (if any)
netsh interface portproxy delete v4tov4 listenport=6379 listenaddress=127.0.0.1 2>$null

# Step 3: Add new proxy rule
netsh interface portproxy add v4tov4 listenport=6379 listenaddress=127.0.0.1 connectport=6379 connectaddress=$wslIP


# Step 4: Confirm
Write-Host "✅ Portproxy set: localhost:6379 → $wslIP:6379"
