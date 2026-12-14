package main

import (
	"encoding/json"
	"testing"
)

func TestSearchByName(t *testing.T) {
	var seed struct{ Products []Product }
	if err := json.Unmarshal(seedJSON, &seed); err != nil {
		t.Fatal(err)
	}
	for query, want := range map[string]string{
		"elden":         "ELDEN RING",
		"eldn rign":     "ELDEN RING",
		"eldenring":     "ELDEN RING",
		"heldivers":     "HELLDIVERS 2",
		"cyberpnuk":     "Cyberpunk 2077: Phantom Liberty",
		"witch":         "The Witcher 3: Wild Hunt Complete Edition",
		"baldurs gate":  "Baldur's Gate 3",
		"spiderman":     "Marvel's Spider-Man 2",
		"ragnarok":      "God of War Ragnarök",
		"mincraft":      "Minecraft: Java & Bedrock Edition",
		"red redemtion": "Red Dead Redemption 2",
	} {
		got := searchByName(seed.Products, query)
		if len(got) == 0 || got[0].Title != want {
			t.Errorf("%q: want %q first, got %d results", query, want, len(got))
		}
		t.Logf("%q -> %d result(s)", query, len(got))
	}
	for _, query := range []string{"zzzzqq", "!!!", "elden forza"} {
		if got := searchByName(seed.Products, query); len(got) != 0 {
			t.Errorf("%q: want nothing, got %q", query, got[0].Title)
		}
	}
	if got := searchByName(seed.Products, " "); len(got) != len(seed.Products) {
		t.Error("empty query should return everything")
	}
}
