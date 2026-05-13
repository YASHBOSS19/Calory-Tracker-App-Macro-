import urllib.request
import json

url = 'http://localhost:8001/signup'
data = {'email': 'test3@test.com', 'password': 'password123', 'full_name': 'Test User'}
req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers={'Content-Type': 'application/json'})

try:
    response = urllib.request.urlopen(req)
    print(response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print(e.code)
    print(e.read().decode('utf-8'))
