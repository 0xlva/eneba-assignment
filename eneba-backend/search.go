package main

import (
	"cmp"
	"slices"
	"strings"
	"unicode"
)

var folder = strings.NewReplacer(
	"ą", "a", "č", "c", "ę", "e", "ė", "e", "į", "i", "š", "s", "ų", "u", "ū", "u", "ž", "z",
	"ö", "o", "ü", "u", "ä", "a", "é", "e", "'", "", "’", "",
)

// words lowercases text, removes accents and splits it on punctuation.
func words(s string) []string {
	return strings.FieldsFunc(folder.Replace(strings.ToLower(s)), func(r rune) bool {
		return !unicode.IsLetter(r) && !unicode.IsDigit(r)
	})
}

// distance counts the typos between two words: a missing, extra, wrong
// or swapped letter each count as one.
func distance(a, b []rune) int {
	d := make([][]int, len(a)+1)
	for i := range d {
		d[i] = make([]int, len(b)+1)
		d[i][0] = i
	}
	for j := range d[0] {
		d[0][j] = j
	}
	for i := 1; i <= len(a); i++ {
		for j := 1; j <= len(b); j++ {
			cost := 1
			if a[i-1] == b[j-1] {
				cost = 0
			}
			d[i][j] = min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+cost)
			if i > 1 && j > 1 && a[i-1] == b[j-2] && a[i-2] == b[j-1] {
				d[i][j] = min(d[i][j], d[i-2][j-2]+1)
			}
		}
	}
	return d[len(a)][len(b)]
}

// Longer words may contain more typos. Numbers must be exact.
func allowedTypos(word []rune) int {
	switch {
	case strings.ContainsFunc(string(word), unicode.IsDigit) || len(word) < 4:
		return 0
	case len(word) < 8:
		return 1
	default:
		return 2
	}
}

// wordScore rates how well a typed word matches a title word; 0 is no match.
func wordScore(query, title string) int {
	switch {
	case query == title:
		return 100
	case strings.HasPrefix(title, query):
		return 80
	case len(query) >= 3 && strings.Contains(title, query):
		return 60
	}
	q, t := []rune(query), []rune(title)
	limit := allowedTypos(q)
	if limit == 0 {
		return 0
	}
	best := distance(q, t)
	// A mistyped beginning of a longer word, such as "heldiv"
	for n := len(q) - 1; n <= len(q)+1 && n < len(t); n++ {
		best = min(best, distance(q, t[:n]))
	}
	if best > limit {
		return 0
	}
	return 50 - 10*best
}

// titleScore requires every typed word to match something in the title.
func titleScore(query []string, title string) int {
	parts := words(title)
	// Joined neighbours let "eldenring" or "spiderman" match
	candidates := slices.Clone(parts)
	for i := 1; i < len(parts); i++ {
		candidates = append(candidates, parts[i-1]+parts[i])
	}
	total := 0
	for _, q := range query {
		best := 0
		for _, c := range candidates {
			best = max(best, wordScore(q, c))
		}
		if best == 0 {
			return 0
		}
		total += best
	}
	return total / len(query)
}

// searchByName returns the matching products, best match first.
// An empty query returns everything.
func searchByName(products []Product, query string) []Product {
	q := words(query)
	if len(q) == 0 {
		if strings.TrimSpace(query) == "" {
			return products
		}
		return []Product{}
	}
	scores := map[string]int{}
	out := []Product{}
	for _, p := range products {
		if score := titleScore(q, p.Title); score > 0 {
			scores[p.ID] = score
			out = append(out, p)
		}
	}
	slices.SortStableFunc(out, func(a, b Product) int { return cmp.Compare(scores[b.ID], scores[a.ID]) })
	return out
}
