const target = new URL('../vinylstudio-b/', location.href)
target.search = location.search
target.hash = location.hash
location.replace(target.href)
