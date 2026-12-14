package main

// JSON tags match the frontend types.

type Offer struct {
	ID            string  `json:"id"`
	SellerName    string  `json:"sellerName"`
	SellerRating  float64 `json:"sellerRating"`
	SalesCount    int     `json:"salesCount"`
	Price         float64 `json:"price"`
	OriginalPrice float64 `json:"originalPrice"`
	IsFeatured    bool    `json:"isFeatured,omitempty"`
}

type Product struct {
	ID          string  `json:"id"`
	Slug        string  `json:"slug"`
	Title       string  `json:"title"`
	Platform    string  `json:"platform"`
	Region      string  `json:"region"`
	Type        string  `json:"type"`
	CoverImage  string  `json:"coverImage"`
	Description string  `json:"description"`
	ReleaseDate string  `json:"releaseDate"`
	Publisher   string  `json:"publisher"`
	Offers      []Offer `json:"offers"`
}

type Promo struct {
	ID           string `json:"id"`
	Eyebrow      string `json:"eyebrow"`
	Title        string `json:"title"`
	Subtitle     string `json:"subtitle"`
	To           string `json:"to"`
	Image        string `json:"image"`
	GradientFrom string `json:"gradientFrom"`
	GradientVia  string `json:"gradientVia"`
	GradientTo   string `json:"gradientTo"`
	AccentColor  string `json:"accentColor"`
}

type HomepageBlock struct {
	Promos      []Promo  `json:"promos,omitempty"`
	ID          string   `json:"id"`
	Type        string   `json:"type"`
	Title       string   `json:"title"`
	Subtitle    string   `json:"subtitle,omitempty"`
	BannerImage string   `json:"bannerImage,omitempty"`
	CtaLink     string   `json:"ctaLink,omitempty"`
	ProductIDs  []string `json:"productIds,omitempty"`
}

type OrderItem struct {
	ProductID    string  `json:"productId"`
	ProductTitle string  `json:"productTitle"`
	Platform     string  `json:"platform"`
	SellerName   string  `json:"sellerName"`
	PricePaid    float64 `json:"pricePaid"`
	DigitalKey   string  `json:"digitalKey"`
}

type Order struct {
	ID        string      `json:"id"`
	CreatedAt string      `json:"createdAt"`
	Total     float64     `json:"total"`
	Status    string      `json:"status"`
	Items     []OrderItem `json:"items"`
}

type User struct {
	ID       int64  `json:"id,string"`
	Username string `json:"username"`
	Email    string `json:"email"`
}

type OrderLine struct {
	ProductID string `json:"productId"`
	OfferID   string `json:"offerId"`
	Quantity  int    `json:"quantity"`
}
