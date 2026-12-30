
import sys
import json
from ytmusicapi import YTMusic

def main():
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Missing command or query"}))
        return

    command = sys.argv[1]
    value = sys.argv[2]

    yt = YTMusic()

    try:
        if command == "search":
            results = yt.search(value, filter="songs")

            songs = []
            for song in results[:10]:
                songs.append({
                    "title": song.get("title"),
                    "artists": [
                        artist.get("name")
                        for artist in song.get("artists", [])
                    ],
                    "videoId": song.get("videoId")
                })

            print(json.dumps(songs))

        elif command == "playlist":
            playlist = yt.get_playlist(value, limit=100)

            tracks = []
            for song in playlist.get("tracks", []):
                tracks.append({
                    "title": song.get("title"),
                    "artists": [
                        artist.get("name")
                        for artist in song.get("artists", [])
                    ],
                    "videoId": song.get("videoId")
                })

            print(json.dumps({
                "title": playlist.get("title"),
                "trackCount": playlist.get("trackCount"),
                "tracks": tracks
            }))

        else:
            print(json.dumps({"error": "Unknown command"}))

    except Exception as error:
        print(json.dumps({"error": str(error)}))

if __name__ == "__main__":
    main()
