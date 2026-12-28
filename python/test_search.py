
from ytmusicapi import YTMusic

yt = YTMusic()

playlist = yt.get_playlist(
    "PLHuS8d6-rPtLvkcbaJiy3h0H-nfg7JmqX",
    limit=100
)

print("Playlist:", playlist.get("title"))
print("Total tracks reported:", playlist.get("trackCount"))
print()

for song in playlist.get("tracks", []):
    print(song.get("title"))
    print(song.get("artists"))
    print("Video ID:", song.get("videoId"))
    print("----------------")
