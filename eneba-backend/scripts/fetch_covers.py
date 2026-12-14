"""Replaces coverImage in seed.json with covers from SteamGridDB.

Run from the backend folder:  python scripts/fetch_covers.py
Needs STEAMGRIDDB_API_KEY in the environment or in .env.
"""
import json
import os
import pathlib
import urllib.error
import urllib.parse
import urllib.request

API = "https://www.steamgriddb.com/api/v2"
ROOT = pathlib.Path(__file__).resolve().parent.parent
SEED = ROOT / "seed.json"

# Product ids whose title differs from the game's name on SteamGridDB.
# Add an entry here if the script picks the wrong game.
SEARCH_NAMES = {
    "prod-2": "Cyberpunk 2077",
    "prod-7": "The Witcher 3: Wild Hunt",
    "prod-16": "Elden Ring",
    "prod-17": "The Sims 4",
    "prod-19": "VALORANT",
    "prod-20": "League of Legends",
    "prod-21": "Roblox",
    "prod-22": "Minecraft",
}


def api_key():
    key = os.environ.get("STEAMGRIDDB_API_KEY")
    env_file = ROOT / ".env"
    if not key and env_file.exists():
        for line in env_file.read_text(encoding="utf-8-sig").splitlines():
            name, _, value = line.partition("=")
            if name.strip() == "STEAMGRIDDB_API_KEY":
                key = value.strip().strip("\"'")
    if not key:
        raise SystemExit("Set STEAMGRIDDB_API_KEY first.")
    return key


def get(path, key):
    request = urllib.request.Request(
        API + path,
        headers={"Authorization": f"Bearer {key}", "User-Agent": "store-seed/1.0"},
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.load(response)["data"]


def find_cover(name, key):
    games = get("/search/autocomplete/" + urllib.parse.quote(name, safe=""), key)
    if not games:
        return None, None
    grids = get(
        f"/grids/game/{games[0]['id']}?dimensions=600x900&types=static&nsfw=false&humor=false",
        key,
    )
    return games[0]["name"], grids[0]["url"] if grids else None


def main():
    key = api_key()
    seed = json.loads(SEED.read_text(encoding="utf-8"))
    for product in seed["products"]:
        # Gift cards are not games, so they keep their current image
        if product["type"] == "Gift Card":
            continue
        name = SEARCH_NAMES.get(product["id"], product["title"])
        try:
            match, url = find_cover(name, key)
        except urllib.error.HTTPError as err:
            if err.code == 401:
                raise SystemExit("SteamGridDB rejected the API key.")
            print(f"FAILED  {product['title']}: HTTP {err.code}")
            continue
        except urllib.error.URLError as err:
            print(f"FAILED  {product['title']}: {err.reason}")
            continue
        if url:
            product["coverImage"] = url
            print(f"OK      {product['title']}  <-  {match}")
        else:
            print(f"NONE    {product['title']}")
    SEED.write_text(json.dumps(seed, indent=2, ensure_ascii=False), encoding="utf-8")
    print("seed.json updated")


if __name__ == "__main__":
    main()
