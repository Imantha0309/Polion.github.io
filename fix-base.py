import re
path = r C:\Users\Rui\Documents\POLION\POLION-\index.html
with open(path, r, encoding=utf8) as f:
    content = f.read()
content = re.sub(r<base[^>]*>, , content, flags=re.IGNORECASE | re.DOTALL)
content = content.replace(<title>Portfolio Maker</title>, <title>Portfolio Maker</title> + chr(10) + <base href=\/Polion.github.io/\>)
with open(path, w, encoding=utf8) as f:
 f.write(content)
print(Done)
