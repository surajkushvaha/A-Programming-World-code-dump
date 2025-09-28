import redis
r = redis.Redis(host='127.0.0.1', port=6379, password='skushvaha')
print(r.ping())

# netsh interface portproxy add v4tov4 listenport=6379 listenaddress=127.0.0.1 connectport=6379 connectaddress=172.19.175.9

# netsh interface portproxy delete v4tov4 listenport=6379 listenaddress=127.0.0.1

# npm install pm2 -g
# pm2 start dist/main.js -i max