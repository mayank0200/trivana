from __future__ import annotations

import math
import random
from datetime import date, timedelta
from typing import Dict, List

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models import (
    Activity,
    Booking,
    BookingItem,
    Commission,
    Coupon,
    Destination,
    EventService,
    EventVenue,
    Expense,
    Group,
    GroupMember,
    GroupMessage,
    GroupPoll,
    GroupVote,
    Invoice,
    LoyaltyTransaction,
    Notification,
    Offer,
    Partner,
    PartyPackage,
    Payment,
    Permission,
    Property,
    PropertyAmenity,
    PropertyImage,
    Review,
    Role,
    Room,
    Transportation,
    TravelPackage,
    User,
    UserPreference,
    VendorProfile,
)

# Curated high-resolution Unsplash photography (royalty-free license)
IMAGES = {
    "manali": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
    "goa": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
    "jaipur": "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
    "udaipur": "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
    "rishikesh": "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=80",
    "kashmir": "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
    "ladakh": "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
    "shimla": "https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=80",
    "kerala": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    "darjeeling": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
    "mussoorie": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
    "mountains": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    "beach": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    "heritage": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
    "city": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
    "forest": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    "dubai": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "bali": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    "thailand": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1200&q=80",
    "maldives": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    "singapore": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "vietnam": "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    "paris": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
    "london": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    "switzerland": "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
    "japan": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "malaysia": "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80",
    "europe": "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    "hotel1": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    "hotel2": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    "hotel3": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    "hotel4": "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
    "hotel5": "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    "villa1": "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    "villa2": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    "villa3": "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
    "villa4": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    "villa5": "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
    "resort1": "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
    "resort2": "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
    "resort3": "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
    "resort4": "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80",
    "party1": "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
    "party2": "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=80",
    "party3": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80",
    "party4": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
    "party5": "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80",
    "party6": "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80",
    "scuba": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    "paragliding": "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=1200&q=80",
    "rafting": "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80",
    "trekking": "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=80",
    "safari": "https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?auto=format&fit=crop&w=1200&q=80",
    "balloon": "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=1200&q=80",
    "yacht": "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1200&q=80",
    "camping": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80",
    "food": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
    "concert": "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
    "cinema": "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
}

DOMESTIC_DESTINATIONS = [
    ("manali", "Manali", "Himachal Pradesh", 949900, 4, "Oct – Jun", 32.2432, 77.1892, IMAGES["manali"], True, ["mountains", "snow", "friends", "adventure"]),
    ("goa", "Goa", "Goa", 899900, 4, "Nov – Feb", 15.2993, 74.1240, IMAGES["goa"], True, ["beach", "party", "villa", "nightlife"]),
    ("jaipur", "Jaipur", "Rajasthan", 649900, 3, "Oct – Mar", 26.9124, 75.7873, IMAGES["jaipur"], True, ["heritage", "luxury", "party", "weekend"]),
    ("udaipur", "Udaipur", "Rajasthan", 799900, 3, "Sep – Mar", 24.5854, 73.7125, IMAGES["udaipur"], True, ["lakes", "honeymoon", "heritage", "wedding"]),
    ("rishikesh", "Rishikesh", "Uttarakhand", 499900, 3, "Sep – May", 30.0869, 78.2676, IMAGES["rishikesh"], True, ["adventure", "rafting", "yoga", "budget"]),
    ("kashmir", "Kashmir", "Jammu & Kashmir", 1899900, 5, "Mar – Oct", 34.0837, 74.7973, IMAGES["kashmir"], True, ["mountains", "honeymoon", "family", "snow"]),
    ("ladakh", "Ladakh", "Ladakh", 2199900, 6, "May – Sep", 34.1526, 77.5771, IMAGES["ladakh"], True, ["adventure", "road_trip", "mountains", "backpacking"]),
    ("shimla", "Shimla", "Himachal Pradesh", 749900, 3, "Year-round", 31.1048, 77.1734, IMAGES["shimla"], True, ["hills", "family", "weekend", "heritage"]),
    ("kerala", "Kerala", "Kerala", 1499900, 5, "Sep – Mar", 9.9312, 76.2673, IMAGES["kerala"], True, ["backwaters", "honeymoon", "nature", "family"]),
    ("darjeeling", "Darjeeling", "West Bengal", 1099900, 4, "Oct – Apr", 27.0360, 88.2627, IMAGES["darjeeling"], True, ["tea", "hills", "couple", "nature"]),
    ("mussoorie", "Mussoorie", "Uttarakhand", 699900, 3, "Mar – Nov", 30.4598, 78.0644, IMAGES["mussoorie"], True, ["hills", "weekend", "couple", "cafe"]),
    ("jodhpur", "Jodhpur", "Rajasthan", 729900, 3, "Oct – Mar", 26.2389, 73.0243, IMAGES["heritage"], False, ["heritage", "desert", "luxury"]),
    ("jaisalmer", "Jaisalmer", "Rajasthan", 849900, 3, "Oct – Feb", 26.9157, 70.9083, IMAGES["safari"], False, ["desert", "camping", "friends"]),
    ("nainital", "Nainital", "Uttarakhand", 599900, 3, "Mar – Jun", 29.3919, 79.4542, IMAGES["mountains"], False, ["lakes", "family", "weekend"]),
    ("coorg", "Coorg", "Karnataka", 949900, 3, "Oct – Mar", 12.3375, 75.8069, IMAGES["forest"], False, ["nature", "coffee", "couple"]),
    ("ooty", "Ooty", "Tamil Nadu", 799900, 3, "Oct – Jun", 11.4102, 76.6950, IMAGES["forest"], False, ["hills", "family", "nature"]),
    ("munnar", "Munnar", "Kerala", 999900, 3, "Sep – Mar", 10.0889, 77.0595, IMAGES["kerala"], False, ["tea", "honeymoon", "hills"]),
    ("andaman", "Andaman", "Andaman & Nicobar", 2399900, 5, "Nov – Apr", 11.7401, 92.6586, IMAGES["scuba"], False, ["beach", "scuba", "honeymoon"]),
    ("pondicherry", "Pondicherry", "Puducherry", 649900, 3, "Oct – Mar", 11.9416, 79.8083, IMAGES["beach"], False, ["beach", "cafe", "weekend"]),
    ("lonavala", "Lonavala", "Maharashtra", 499900, 2, "Jul – Feb", 18.7557, 73.4091, IMAGES["villa2"], False, ["villa", "party", "weekend"]),
    ("alibaug", "Alibaug", "Maharashtra", 899900, 2, "Nov – May", 18.6414, 72.8722, IMAGES["villa1"], False, ["villa", "beach", "party"]),
    ("varanasi", "Varanasi", "Uttar Pradesh", 549900, 3, "Oct – Mar", 25.3176, 82.9739, IMAGES["heritage"], False, ["spiritual", "heritage", "culture"]),
    ("amritsar", "Amritsar", "Punjab", 529900, 2, "Oct – Mar", 31.6340, 74.8723, IMAGES["heritage"], False, ["spiritual", "food", "weekend"]),
    ("agra", "Agra", "Uttar Pradesh", 429900, 2, "Oct – Mar", 27.1767, 78.0081, IMAGES["heritage"], False, ["heritage", "weekend", "family"]),
    ("kasol", "Kasol", "Himachal Pradesh", 479900, 3, "Mar – Jun", 32.0100, 77.3150, IMAGES["camping"], False, ["backpacking", "camping", "friends"]),
    ("bir-billing", "Bir Billing", "Himachal Pradesh", 549900, 3, "Oct – Jun", 32.0499, 76.7160, IMAGES["paragliding"], False, ["paragliding", "adventure", "solo"]),
    ("spiti", "Spiti Valley", "Himachal Pradesh", 1899900, 6, "Jun – Sep", 32.2461, 78.0349, IMAGES["ladakh"], False, ["adventure", "road_trip", "mountains"]),
    ("gangtok", "Gangtok", "Sikkim", 1299900, 4, "Mar – Jun", 27.3389, 88.6065, IMAGES["darjeeling"], False, ["mountains", "family", "nature"]),
    ("shillong", "Shillong", "Meghalaya", 1399900, 4, "Sep – May", 25.5788, 91.8933, IMAGES["forest"], False, ["nature", "music", "friends"]),
    ("hampi", "Hampi", "Karnataka", 679900, 3, "Oct – Feb", 15.3350, 76.4600, IMAGES["heritage"], False, ["heritage", "backpacking", "solo"]),
]

INTL_DESTINATIONS = [
    ("dubai", "Dubai", "UAE", 3899900, 5, "Nov – Mar", 25.2048, 55.2708, IMAGES["dubai"], True, ["luxury", "shopping", "desert", "party"], "Check current UAE tourist visa requirements on the official ICP portal prior to travel.", "https://icp.gov.ae"),
    ("bali", "Bali", "Indonesia", 3499900, 5, "Apr – Oct", -8.3405, 115.0920, IMAGES["bali"], True, ["villa", "honeymoon", "beach", "adventure"], "Verify Visa-on-Arrival / e-VOA rules for your nationality on official Indonesian immigration sources.", "https://molina.imigrasi.go.id"),
    ("thailand", "Thailand", "Thailand", 2799900, 5, "Nov – Apr", 13.7563, 100.5018, IMAGES["thailand"], True, ["beach", "party", "budget", "friends"], "Review current Thai entry rules and visa exemption validity via the official Thai e-Visa portal.", "https://www.thaievisa.go.th"),
    ("maldives", "Maldives", "Maldives", 5999900, 4, "Nov – Apr", 3.2028, 73.2207, IMAGES["maldives"], True, ["honeymoon", "luxury", "beach", "villa"], "Submit IMUGA traveller declaration before arrival; confirm entry rules via Maldives Immigration.", "https://immigration.gov.mv"),
    ("singapore", "Singapore", "Singapore", 4299900, 4, "Feb – Apr", 1.3521, 103.8198, IMAGES["singapore"], True, ["city", "family", "luxury", "food"], "Submit SG Arrival Card within 3 days prior to arrival and verify visa eligibility with ICA Singapore.", "https://www.ica.gov.sg"),
    ("vietnam", "Vietnam", "Vietnam", 3199900, 6, "Feb – Apr", 21.0278, 105.8342, IMAGES["vietnam"], True, ["budget", "food", "adventure", "friends"], "Verify e-Visa requirements on the official Vietnam Immigration portal.", "https://evisa.xuatnhapcanh.gov.vn"),
    ("paris", "Paris", "France", 8999900, 6, "Apr – Oct", 48.8566, 2.3522, IMAGES["paris"], True, ["honeymoon", "luxury", "culture", "city"], "Schengen visa requirements apply for Indian passport holders; consult France-Visas.", "https://france-visas.gouv.fr"),
    ("london", "London", "United Kingdom", 9499900, 6, "May – Sep", 51.5072, -0.1276, IMAGES["london"], True, ["city", "culture", "family", "shopping"], "Standard Visitor visa rules apply; confirm on GOV.UK prior to booking non-refundable travel.", "https://www.gov.uk/standard-visitor"),
    ("switzerland", "Switzerland", "Switzerland", 10999900, 7, "Jun – Sep", 46.8182, 8.2275, IMAGES["switzerland"], True, ["mountains", "honeymoon", "luxury", "scenic"], "Schengen visa required for eligible Indian passport holders; verify with Swiss FDFA.", "https://www.eda.admin.ch"),
    ("japan", "Japan", "Japan", 8499900, 7, "Mar – May", 35.6762, 139.6503, IMAGES["japan"], True, ["culture", "food", "city", "tech"], "Confirm e-Visa or sticker visa requirements via the Ministry of Foreign Affairs of Japan.", "https://www.mofa.go.jp"),
    ("malaysia", "Malaysia", "Malaysia", 2699900, 4, "Dec – Apr", 3.1390, 101.6869, IMAGES["malaysia"], True, ["city", "family", "budget", "food"], "Review Malaysia Digital Arrival Card (MDAC) and visa-free rules on official JIM portals.", "https://imigresen-online.imi.gov.my"),
    ("sri-lanka", "Sri Lanka", "Sri Lanka", 2499900, 5, "Dec – Mar", 7.8731, 80.7718, IMAGES["beach"], False, ["beach", "nature", "budget"], "Verify current ETA / e-Visa guidelines with Sri Lanka Immigration.", "https://www.eta.gov.lk"),
    ("nepal", "Nepal", "Nepal", 1699900, 4, "Oct – Dec", 27.7172, 85.3240, IMAGES["mountains"], False, ["trekking", "mountains", "budget"], "Indian citizens may carry valid Passport or Voter ID; confirm latest advisory before departure.", "https://www.immigration.gov.np"),
    ("bhutan", "Bhutan", "Bhutan", 2899900, 5, "Mar – May", 27.5142, 90.4336, IMAGES["darjeeling"], False, ["mountains", "culture", "nature"], "Sustainable Development Fee (SDF) & permit apply; confirm via Department of Immigration Bhutan.", "https://visitbhutan.com"),
    ("abu-dhabi", "Abu Dhabi", "UAE", 3999900, 4, "Nov – Mar", 24.4539, 54.3773, IMAGES["dubai"], False, ["luxury", "family", "adventure"], "Verify UAE entry requirements on official government portals.", "https://icp.gov.ae"),
    ("turkey", "Turkey", "Türkiye", 6499900, 6, "Apr – Jun", 41.0082, 28.9784, IMAGES["balloon"], False, ["culture", "balloon", "couple"], "Verify e-Visa / sticker visa rules on the official Turkish e-Visa website.", "https://www.evisa.gov.tr"),
    ("greece", "Greece", "Greece", 8999900, 6, "May – Sep", 36.3932, 25.4615, IMAGES["resort2"], False, ["islands", "honeymoon", "luxury"], "Schengen visa rules apply; confirm on the Hellenic Ministry of Foreign Affairs site.", "https://www.mfa.gr"),
    ("italy", "Italy", "Italy", 9299900, 7, "Apr – Oct", 41.9028, 12.4964, IMAGES["europe"], False, ["heritage", "food", "honeymoon"], "Schengen visa required for applicable nationalities; confirm via VistoperItalia.", "https://vistoperitalia.esteri.it"),
    ("south-korea", "South Korea", "South Korea", 7499900, 6, "Mar – May", 37.5665, 126.9780, IMAGES["japan"], False, ["city", "culture", "food"], "Review K-ETA / visa policy via Korea Visa Portal.", "https://www.visa.go.kr"),
    ("mauritius", "Mauritius", "Mauritius", 5899900, 5, "May – Dec", -20.3484, 57.5522, IMAGES["maldives"], False, ["beach", "honeymoon", "family"], "Verify All-in-One Travel Form and entry conditions via Passport and Immigration Office Mauritius.", "https://passport.govmu.org"),
]

HOTEL_PREFIXES = ["Aurelia", "Solstice", "Velvet", "Horizon", "Crestview", "Meridian", "Sapphire", "Saffron", "Opal", "Caspian", "Veranda", "Lumen", "Monarch", "Alder", "Breeze", "Cedar", "Marigold", "Ivory", "Tridenta", "Verve"]
HOTEL_SUFFIXES = ["Grand Hotel", "Suites & Spa", "Boutique Stay", "Urban Retreat", "Signature Inn", "Courtyard", "Skyline Hotel", "Palace Stay", "Residency", "Heights"]
VILLA_SUFFIXES = ["Private Pool Villa", "Hillcrest Villa", "Garden Villa", "Sunset Villa", "Luxe Villa", "Escape Villa", "Breeze Pool Villa", "Signature Villa"]
RESORT_SUFFIXES = ["Bay Resort", "Forest Resort", "Alpine Resort", "Lagoon Resort", "Wellness Resort", "Valley Resort", "Heritage Resort"]

PROPERTY_CITY_IMAGES = {
    "Manali": [IMAGES["manali"], IMAGES["mountains"], IMAGES["hotel2"], IMAGES["resort4"]],
    "Goa": [IMAGES["goa"], IMAGES["beach"], IMAGES["villa1"], IMAGES["resort2"]],
    "Jaipur": [IMAGES["jaipur"], IMAGES["heritage"], IMAGES["hotel3"], IMAGES["villa3"]],
    "Udaipur": [IMAGES["udaipur"], IMAGES["hotel1"], IMAGES["resort1"], IMAGES["villa4"]],
    "Rishikesh": [IMAGES["rishikesh"], IMAGES["camping"], IMAGES["rafting"], IMAGES["resort4"]],
    "Lonavala": [IMAGES["villa2"], IMAGES["villa5"], IMAGES["villa1"], IMAGES["hotel4"]],
    "Alibaug": [IMAGES["villa1"], IMAGES["villa4"], IMAGES["beach"], IMAGES["resort3"]],
    "Dubai": [IMAGES["dubai"], IMAGES["hotel2"], IMAGES["hotel5"], IMAGES["resort2"]],
    "Bali": [IMAGES["bali"], IMAGES["villa1"], IMAGES["resort3"], IMAGES["resort1"]],
    "Maldives": [IMAGES["maldives"], IMAGES["resort2"], IMAGES["resort3"], IMAGES["hotel1"]],
    "Kashmir": [IMAGES["kashmir"], IMAGES["mountains"], IMAGES["hotel3"], IMAGES["resort4"]],
    "Kerala": [IMAGES["kerala"], IMAGES["resort1"], IMAGES["villa3"], IMAGES["hotel4"]],
    "Shimla": [IMAGES["shimla"], IMAGES["mountains"], IMAGES["hotel5"], IMAGES["resort4"]],
    "Switzerland": [IMAGES["switzerland"], IMAGES["mountains"], IMAGES["hotel2"], IMAGES["resort4"]],
    "Thailand": [IMAGES["thailand"], IMAGES["beach"], IMAGES["resort3"], IMAGES["villa1"]],
}

FALLBACK_STAY_IMGS = [IMAGES["hotel1"], IMAGES["hotel2"], IMAGES["hotel3"], IMAGES["hotel4"], IMAGES["villa1"], IMAGES["villa2"], IMAGES["resort1"], IMAGES["resort2"]]

VENDOR_CATEGORIES = [
    ("dj", "Pulsecraft Audio Collective", 1800000),
    ("photographer", "FrameCraft Visual Studio", 2200000),
    ("videographer", "CineTrail Reels & Films", 2600000),
    ("decorator", "Marigold & Neon Decorators", 2000000),
    ("caterer", "Saffron Table Catering", 3500000),
    ("event_planner", "CelebrationWorks Events", 3000000),
    ("singer", "Echo Acoustic Live", 1900000),
    ("transport", "DriveLine Party Coaches", 1400000),
    ("adventure", "SummitRush Experiences", 850000),
    ("guide", "LocalCompass Walks", 450000),
    ("cake", "VelvetCrumb Bespoke Cakes", 350000),
    ("cleaning", "SparkleCrew Post-Event", 400000),
]

EVENT_SERVICES_SEED = [
    ("dj", "Pro DJ & Console", "dj", "4-hour club DJ set with curated Bollywood, EDM & chill playlists.", 1499900, "flat", "music"),
    ("music_system", "Concert Sound & Bass Rig", "music", "2000W dual tops, subwoofer, cordless mics & mixer.", 799900, "flat", "volume-2"),
    ("catering", "Signature Buffet Catering", "catering", "Welcome mocktails, 4 starters, 4 mains, breads & dessert spread.", 99900, "per_person", "utensils"),
    ("decoration", "Theme Balloon & Floral Decor", "decoration", "Custom backdrop, fairy lights, table styling & welcome easel.", 1299900, "flat", "sparkles"),
    ("photographer", "Candid Event Photographer", "photographer", "4-hour coverage with 150+ edited high-res photos.", 1199900, "flat", "camera"),
    ("videographer", "Cinematic Reel & Aftermovie", "videographer", "4K highlights reel delivered within 48 hours.", 1499900, "flat", "video"),
    ("cake", "Designer Celebration Cake (2 kg)", "cake", "Custom flavor, fondant/cream theme & sparkler candles.", 349900, "flat", "cake"),
    ("live_singer", "Live Acoustic Singer / Guitarist", "singer", "Two 60-minute unplugged sets for rooftop or poolside vibes.", 1599900, "flat", "mic"),
    ("event_host", "Emcee & Party Games Host", "host", "High-energy host managing trivia, games, toasts & flow.", 899900, "flat", "megaphone"),
    ("security", "Dedicated Event Security (2 Guards)", "security", "Access control, parking & peaceful guest coordination.", 499900, "flat", "shield"),
    ("cleaning", "Post-Party Deep Cleaning Crew", "cleaning", "Full venue reset and waste management after the event.", 349900, "flat", "spray-can"),
    ("bonfire", "Mountain / Lawn Bonfire Setup", "bonfire", "Safe fire pit, firewood bundle, lanterns & cozy seating.", 449900, "flat", "flame"),
    ("bbq", "Live Charcoal BBQ Grill Station", "bbq", "Live chef with marinated veg & non-veg skewers.", 69900, "per_person", "flame"),
    ("transport", "Chauffeur Party Shuttle (14-seater)", "transport", "Round-trip AC tempo traveller pickup & drop.", 849900, "flat", "car"),
    ("pool_access", "Poolside Lounge & Float Kit", "pool", "Daybeds, illuminated pool floats, towels & sunset deck setup.", 549900, "flat", "waves"),
    ("event_manager", "Personal TRIVANA Event Manager", "event_manager", "On-site coordinator handling vendors, timeline & surprises.", 799900, "flat", "clipboard-check"),
]

ACTIVITY_TEMPLATES = [
    ("Scuba Diving at Grand Island", "scuba", "Goa", 4.0, 349900, IMAGES["scuba"]),
    ("Paragliding Tandem Flight", "paragliding", "Bir Billing", 2.0, 299900, IMAGES["paragliding"]),
    ("White Water River Rafting (16 km)", "rafting", "Rishikesh", 3.5, 149900, IMAGES["rafting"]),
    ("Triund Sunrise Ridge Trek", "trekking", "Manali", 6.0, 189900, IMAGES["trekking"]),
    ("Red Dunes Desert Safari & BBQ", "desert_safari", "Dubai", 6.0, 449900, IMAGES["safari"]),
    ("Hot Air Balloon Sunrise Ride", "hot_air_balloon", "Jaipur", 2.5, 949900, IMAGES["balloon"]),
    ("Private Sunset Yacht Charter", "yacht", "Goa", 3.0, 1899900, IMAGES["yacht"]),
    ("Luxury Marina Cruise Dinner", "cruise_dinner", "Dubai", 3.0, 549900, IMAGES["yacht"]),
    ("Riverside Starlight Camping", "camping", "Rishikesh", 14.0, 219900, IMAGES["camping"]),
    ("Private Rooftop Cinema Night", "private_cinema", "Jaipur", 3.5, 599900, IMAGES["cinema"]),
    ("Live Indie Music & Dinner", "live_music", "Goa", 3.0, 169900, IMAGES["concert"]),
    ("Old City Culinary Food Walk", "food_tour", "Jaipur", 3.0, 119900, IMAGES["food"]),
    ("Travel Reel Creator Shoot (2 hrs)", "reel_creator", "Udaipur", 2.0, 499900, IMAGES["udaipur"]),
    ("Ubud Jungle Swing & Waterfall Tour", "trekking", "Bali", 6.0, 299900, IMAGES["bali"]),
    ("Phi Phi Island Speedboat Hop", "yacht", "Thailand", 7.0, 399900, IMAGES["thailand"]),
]


def seed_database(db: Session) -> Dict[str, int]:
    """Idempotent seed function populating realistic fictional TRIVANA inventory."""
    if db.query(Destination).count() >= 50:
        return {"status": "already_seeded", "destinations": db.query(Destination).count(), "properties": db.query(Property).count()}

    rng = random.Random(2026)

    # 1. Roles & Permissions
    role_defs = {
        "customer": ["booking:create", "booking:read_own", "group:manage", "ai:chat"],
        "partner": ["property:manage", "booking:respond", "payout:read"],
        "vendor": ["service:manage", "quotation:send", "booking:respond"],
        "admin": ["admin:all", "users:manage", "approvals:manage", "analytics:read", "refunds:manage"],
    }
    for rname, perms in role_defs.items():
        role = db.query(Role).filter_by(name=rname).first()
        if not role:
            role = Role(name=rname, description=f"TRIVANA {rname} role")
            db.add(role)
            db.flush()
            for p in perms:
                db.add(Permission(role_id=role.id, code=p, description=p))

    # 2. Demo Accounts (dev only)
    demo_users_data = [
        ("customer@trivana.demo", "Aarav Sharma", "customer", "Trivana@123", "Jaipur", True),
        ("partner@trivana.demo", "Meera Nair", "partner", "Trivana@123", "Goa", False),
        ("vendor@trivana.demo", "Rohan Kulkarni", "vendor", "Trivana@123", "Jaipur", False),
        ("admin@trivana.demo", "TRIVANA Admin", "admin", "Admin@123", "Bengaluru", False),
        ("ananya@trivana.demo", "Ananya Verma", "customer", "Trivana@123", "Delhi", True),
        ("kabir@trivana.demo", "Kabir Mehta", "customer", "Trivana@123", "Mumbai", True),
    ]
    users_by_email: Dict[str, User] = {}
    for email, name, role, pwd, city, buddy in demo_users_data:
        u = db.query(User).filter_by(email=email).first()
        if not u:
            u = User(
                email=email,
                full_name=name,
                password_hash=hash_password(pwd),
                role=role,
                city=city,
                is_verified=True,
                is_demo_account=True,
                travel_buddy_opt_in=buddy,
                bio=f"Explorer & celebration planner based in {city}.",
                loyalty_points=2450 if role == "customer" else 500,
                referral_code=f"TRV{name.split()[0].upper()[:4]}{rng.randint(10, 99)}",
            )
            db.add(u)
            db.flush()
            db.add(UserPreference(user_id=u.id, currency="INR", language="en", interests_json=["beach", "villa", "party", "mountains"]))
        users_by_email[email] = u

    # Partner profile
    partner_user = users_by_email["partner@trivana.demo"]
    partner = db.query(Partner).filter_by(user_id=partner_user.id).first()
    if not partner:
        partner = Partner(
            user_id=partner_user.id,
            business_name="Coastline & Crest Hospitality (Demo)",
            gst_number="08DEMO1234F1Z5",
            city="Goa",
            verification_status="approved",
            total_earnings_minor=48500000,
        )
        db.add(partner)
        db.flush()

    # 3. Destinations (30 domestic + 20 international)
    dest_map: Dict[str, Destination] = {}
    for slug, name, state, price, days, season, lat, lon, img, trending, tags in DOMESTIC_DESTINATIONS:
        d = Destination(
            slug=slug,
            name=name,
            state_or_region=state,
            country="India",
            is_international=False,
            is_trending=trending,
            tagline=f"Handpicked stays, adventures & celebrations in {name}",
            description=f"Discover {name}, {state} — curated villas, boutique hotels, local experiences, and effortless group planning with TRIVANA.",
            hero_image_url=img,
            starting_price_minor=price,
            recommended_days=days,
            best_season=season,
            latitude=lat,
            longitude=lon,
            experiences_count=rng.randint(14, 48),
            tags_json=tags,
        )
        db.add(d)
        db.flush()
        dest_map[name] = d

    for slug, name, country, price, days, season, lat, lon, img, trending, tags, visa, visa_url in INTL_DESTINATIONS:
        d = Destination(
            slug=slug,
            name=name,
            state_or_region=country,
            country=country,
            is_international=True,
            is_trending=trending,
            tagline=f"Seamless international escapes & luxury stays in {name}",
            description=f"Plan your {name} holiday with flights, curated resorts, day-wise sightseeing, and transparent cost breakdowns.",
            hero_image_url=img,
            starting_price_minor=price,
            recommended_days=days,
            best_season=season,
            latitude=lat,
            longitude=lon,
            experiences_count=rng.randint(18, 65),
            visa_info_note=visa,
            visa_source_url=visa_url,
            visa_last_updated="2026-12-01",
            tags_json=tags,
        )
        db.add(d)
        db.flush()
        dest_map[name] = d

    # 4. Properties: 100 Hotels, 50 Villas, 30 Resorts (180 total)
    city_pool = ["Manali", "Goa", "Jaipur", "Udaipur", "Rishikesh", "Kashmir", "Shimla", "Kerala", "Lonavala", "Alibaug", "Dubai", "Bali", "Maldives", "Thailand", "Switzerland"]
    created_props: List[Property] = []

    def add_property(idx: int, ptype: str, count_label: str) -> Property:
        city = city_pool[idx % len(city_pool)]
        dest = dest_map.get(city)
        country = dest.country if dest else "India"
        prefix = HOTEL_PREFIXES[idx % len(HOTEL_PREFIXES)]
        if ptype == "hotel":
            suffix = HOTEL_SUFFIXES[idx % len(HOTEL_SUFFIXES)]
            base_price = rng.choice([289900, 399900, 529900, 699900, 899900, 1249900, 1699900])
            beds = rng.randint(1, 3)
            guests = beds * 2
            party_ok = idx % 5 == 0
        elif ptype == "villa":
            suffix = VILLA_SUFFIXES[idx % len(VILLA_SUFFIXES)]
            base_price = rng.choice([999900, 1499900, 1999900, 2699900, 3499900, 4499900])
            beds = rng.randint(3, 6)
            guests = beds * 3
            party_ok = idx % 2 == 0 or True
            if idx % 7 == 0:
                party_ok = False
        else:
            suffix = RESORT_SUFFIXES[idx % len(RESORT_SUFFIXES)]
            base_price = rng.choice([749900, 1099900, 1599900, 2299900, 3199900])
            beds = rng.randint(2, 4)
            guests = beds * 2 + 2
            party_ok = idx % 3 != 0

        if dest and dest.is_international:
            base_price = int(base_price * 1.45)

        name = f"{prefix} {city} {suffix} #{idx + 1}" if count_label == "hotel" and idx >= 40 else f"{prefix} {city} {suffix}"
        slug = f"{prefix.lower()}-{city.lower().replace(' ', '-')}-{ptype}-{idx + 1}"
        imgs = PROPERTY_CITY_IMAGES.get(city, FALLBACK_STAY_IMGS)
        rating = round(rng.uniform(4.2, 4.9), 1)
        orig_price = int(base_price * rng.uniform(1.12, 1.32)) if idx % 2 == 0 else None

        prop = Property(
            slug=slug,
            owner_partner_id=partner.id if idx % 3 == 0 else None,
            destination_id=dest.id if dest else None,
            name=name,
            property_type=ptype,
            city=city,
            country=country,
            address=f"{rng.randint(10, 99)} Scenic Boulevard, {city}",
            description=(
                f"Experience refined hospitality at {name} in {city}. "
                f"Thoughtfully designed for modern travellers, weekend escapes, and curated celebrations — "
                f"{'private events and music lounge permitted within local timings.' if party_ok else 'peaceful retreat ideal for families and quiet getaways.'} "
                "(Sample demo listing)"
            ),
            star_rating=rng.choice([3, 4, 4, 5, 5]),
            guest_rating=rating,
            review_count=rng.randint(18, 286),
            price_per_night_minor=base_price,
            original_price_minor=orig_price,
            security_deposit_minor=500000 if party_ok else 0,
            event_charge_minor=800000 if party_ok else 0,
            max_guests=guests,
            bedrooms=beds,
            bathrooms=max(1, beds),
            distance_km=round(rng.uniform(0.6, 12.4), 1),
            latitude=(dest.latitude if dest else 26.9) + rng.uniform(-0.04, 0.04),
            longitude=(dest.longitude if dest else 75.7) + rng.uniform(-0.04, 0.04),
            free_cancellation=idx % 4 != 0,
            breakfast_included=ptype in ("hotel", "resort") or idx % 2 == 0,
            has_pool=ptype in ("villa", "resort") or idx % 2 == 0,
            private_pool=ptype == "villa" or idx % 6 == 0,
            has_wifi=True,
            has_parking=True,
            pet_friendly=idx % 3 == 0,
            party_allowed=party_ok,
            couple_friendly=True,
            mountain_view=city in ("Manali", "Kashmir", "Shimla", "Switzerland", "Rishikesh"),
            beach_access=city in ("Goa", "Alibaug", "Maldives", "Bali", "Thailand"),
            instant_booking=idx % 5 != 0,
            accessible=idx % 4 == 0,
            verification_status="pending" if idx == 99 and ptype == "hotel" else "approved",
            is_featured=idx < 8,
            is_sample_data=True,
            nearby_attractions_json=[
                {"name": f"{city} Viewpoint", "distance_km": round(rng.uniform(1.2, 4.5), 1)},
                {"name": f"Old Town Market, {city}", "distance_km": round(rng.uniform(1.8, 6.2), 1)},
                {"name": f"Sunset Lounge & Dining", "distance_km": round(rng.uniform(0.5, 3.0), 1)},
            ],
        )
        db.add(prop)
        db.flush()

        for s_idx, url in enumerate(imgs):
            db.add(PropertyImage(property_id=prop.id, url=url, caption=f"{name} view {s_idx + 1}", sort_order=s_idx))

        amenity_list = ["High-Speed Wi-Fi", "Air Conditioning", "Free Parking", "24/7 Support"]
        if prop.has_pool:
            amenity_list.append("Swimming Pool")
        if prop.private_pool:
            amenity_list.append("Private Plunge Pool")
        if prop.breakfast_included:
            amenity_list.append("Complimentary Breakfast")
        if prop.party_allowed:
            amenity_list.append("Party & Event Friendly")
        if prop.mountain_view:
            amenity_list.append("Mountain View Deck")
        if prop.beach_access:
            amenity_list.append("Beach Access")
        if prop.pet_friendly:
            amenity_list.append("Pet Friendly")

        for a in amenity_list:
            db.add(PropertyAmenity(property_id=prop.id, name=a, category="highlight"))

        # Add rooms
        room_specs = [
            ("Deluxe Suite", 2, "King Bed", 420, base_price, 6),
            ("Signature Panoramic Suite", 4, "2 Queen Beds", 680, int(base_price * 1.45), 4),
        ]
        if ptype == "villa":
            room_specs = [("Entire Private Villa", guests, f"{beds} King Beds", 2400, base_price, 1)]
        for rname, occ, bed, area, rprice, units in room_specs:
            db.add(Room(property_id=prop.id, name=rname, description=f"Spacious {rname.lower()} at {name}.", max_occupancy=occ, bed_type=bed, area_sqft=area, price_per_night_minor=rprice, total_units=units, breakfast_included=prop.breakfast_included))
        return prop

    for i in range(100):
        created_props.append(add_property(i, "hotel", "hotel"))
    for i in range(50):
        created_props.append(add_property(i, "villa", "villa"))
    for i in range(30):
        created_props.append(add_property(i, "resort", "resort"))

    # 5. Vendors (30) & Event Services
    vendor_user = users_by_email["vendor@trivana.demo"]
    created_vendors: List[VendorProfile] = []
    vendor_cities = ["Jaipur", "Goa", "Manali", "Udaipur", "Delhi", "Mumbai", "Bengaluru", "Pune"]
    for idx in range(30):
        cat, base_name, start_price = VENDOR_CATEGORIES[idx % len(VENDOR_CATEGORIES)]
        v_user = vendor_user if idx == 0 else None
        if not v_user:
            v_email = f"vendor{idx + 1}@trivana.demo"
            v_user = User(
                email=v_email,
                full_name=f"{base_name} Lead",
                password_hash=hash_password("Trivana@123"),
                role="vendor",
                city=vendor_cities[idx % len(vendor_cities)],
                is_verified=True,
                is_demo_account=True,
            )
            db.add(v_user)
            db.flush()
        city = vendor_cities[idx % len(vendor_cities)]
        vp = VendorProfile(
            user_id=v_user.id,
            business_name=f"{base_name} — {city}" if idx >= len(VENDOR_CATEGORIES) else base_name,
            category=cat,
            city=city,
            service_areas_json=[city, "Nearby Resorts", "Private Villas"],
            description=f"Trusted {cat.replace('_', ' ')} team in {city} delivering curated events, punctual setup, and transparent pricing. (Demo vendor)",
            starting_price_minor=start_price + (idx % 4) * 200000,
            rating=round(rng.uniform(4.4, 4.95), 2),
            review_count=rng.randint(15, 190),
            portfolio_images_json=[IMAGES[f"party{(idx % 6) + 1}"]],
            available_same_day=idx % 4 != 0,
            verification_status="pending" if idx >= 28 else "approved",
            is_sample_data=True,
        )
        db.add(vp)
        db.flush()
        created_vendors.append(vp)

    for idx, (code, name, cat, desc, price, unit, icon) in enumerate(EVENT_SERVICES_SEED):
        db.add(EventService(
            vendor_id=created_vendors[idx % len(created_vendors)].id,
            code=code,
            name=name,
            category=cat,
            description=desc,
            price_minor=price,
            pricing_unit=unit,
            available_same_day=True,
            icon_name=icon,
            active=True,
        ))

    # 6. Event Venues (30) & Party Packages
    venue_types = ["villa", "farmhouse", "resort", "hotel", "rooftop", "banquet", "beach", "lawn", "camping"]
    for idx in range(30):
        vtype = venue_types[idx % len(venue_types)]
        city = vendor_cities[idx % len(vendor_cities)]
        cap = rng.choice([25, 40, 60, 100, 150])
        base = rng.choice([1499900, 2199900, 2999900, 3999900, 5499900])
        db.add(EventVenue(
            property_id=created_props[idx % len(created_props)].id if vtype in ("villa", "resort", "hotel") else None,
            owner_partner_id=partner.id if idx % 3 == 0 else None,
            name=f"{HOTEL_PREFIXES[idx % len(HOTEL_PREFIXES)]} {city} {vtype.title()} Lounge",
            venue_type=vtype,
            city=city,
            address=f"{rng.randint(5, 88)} Celebration Avenue, {city}",
            capacity=cap,
            indoor_outdoor="both" if idx % 2 == 0 else ("outdoor" if idx % 3 == 0 else "indoor"),
            overnight_stay_available=vtype in ("villa", "farmhouse", "resort", "camping"),
            base_price_minor=base,
            security_deposit_minor=500000,
            rating=round(rng.uniform(4.4, 4.9), 1),
            review_count=rng.randint(12, 95),
            available_today=idx % 3 != 0,
            setup_time_hours=rng.choice([2, 3, 4]),
            available_slots_json=["17:00 – 22:00", "19:00 – 00:00", "14:00 – 19:00"],
            distance_km=round(rng.uniform(1.5, 14.2), 1),
            instant_booking=idx % 4 != 0,
            image_url=IMAGES[f"party{(idx % 6) + 1}"],
            gallery_json=[IMAGES["party1"], IMAGES["party2"], IMAGES["villa1"]],
            description=f"Curated {vtype} celebration space in {city} with sound-ready interiors, mood lighting, parking, and optional overnight stays. (Demo venue)",
            is_sample_data=True,
        ))

    party_pkg_defs = [
        ("Neon Rooftop Birthday Bash", "Birthday", "Jaipur", "Neon", 25, 2999900, False, ["Rooftop access", "DJ & lighting", "Theme decor", "2kg designer cake", "Mocktails & snacks"]),
        ("Sunset Private Villa Pool Party", "Pool Party", "Goa", "Beach", 20, 4499900, True, ["Private pool villa", "Pool floats & lounge", "DJ console", "BBQ station", "Post-party cleaning"]),
        ("Royal Heritage Anniversary Soirée", "Anniversary", "Udaipur", "Royal", 16, 3899900, True, ["Lakeside lawn", "Floral canopy", "Acoustic singer", "Photographer", "Candlelight dinner"]),
        ("High-Voltage Bachelor Weekend", "Bachelor Party", "Goa", "Luxury", 14, 5999900, True, ["4BHK Pool Villa", "DJ & sound rig", "Live BBQ", "Shuttle cab", "Reel videographer"]),
        ("Mountain Bonfire Reunion", "Friends Reunion", "Manali", "Minimal", 18, 3499900, True, ["Mountain-view cabin", "Bonfire & lanterns", "BBQ dinner", "Acoustic guitarist", "Breakfast"]),
        ("Instant Tonight Surprise Setup", "Surprise Party", "Jaipur", "Floral", 12, 1899900, False, ["Ready-in-2-hours decor", "Custom cake", "Personal note board", "Candid photographer"]),
        ("Corporate Rooftop Mixer", "Corporate Event", "Bengaluru", "Minimal", 50, 7499900, False, ["AV projector & mic", "Executive buffet", "Emcee host", "Valet & security"]),
        ("College Farewell Glow Night", "College Party", "Pune", "Neon", 45, 4999900, False, ["Farmhouse lawn", "Pro DJ & bass", "Neon photo booth", "Snacks & mocktails"]),
    ]
    for idx, (title, occ, city, theme, cap, price, stay, incl) in enumerate(party_pkg_defs):
        db.add(PartyPackage(
            title=title,
            occasion=occ,
            city=city,
            theme=theme,
            guest_capacity=cap,
            duration_hours=6,
            price_minor=price,
            available_today=True,
            setup_time_hours=2,
            includes_stay=stay,
            included_services_json=incl,
            image_url=IMAGES[f"party{(idx % 6) + 1}"],
            description=f"All-in-one {occ.lower()} package in {city} designed with TRIVANA verified partner venues & vendors. (Demo package)",
            is_sample_data=True,
        ))

    # 7. Travel Packages (50)
    pkg_categories = ["friends", "couple", "family", "honeymoon", "adventure", "luxury", "backpacking", "student", "corporate", "road_trip"]
    all_dests = list(dest_map.values())
    for idx in range(50):
        dest = all_dests[idx % len(all_dests)]
        cat = pkg_categories[idx % len(pkg_categories)]
        days = dest.recommended_days
        price = dest.starting_price_minor + rng.randint(0, 800000)
        if cat == "luxury":
            price = int(price * 1.45)
        elif cat == "student":
            price = int(price * 0.78)
        db.add(TravelPackage(
            slug=f"{dest.slug}-{cat}-escape-{idx + 1}",
            destination_id=dest.id,
            title=f"{dest.name} {cat.title()} Escape — {days}D/{days - 1}N",
            category=cat,
            is_international=dest.is_international,
            origin_city=rng.choice(["Delhi", "Mumbai", "Jaipur", "Bengaluru"]),
            destination_name=dest.name,
            duration_days=days,
            duration_nights=max(1, days - 1),
            price_per_person_minor=price,
            original_price_minor=int(price * 1.22),
            rating=round(rng.uniform(4.4, 4.95), 2),
            review_count=rng.randint(22, 240),
            hero_image_url=dest.hero_image_url,
            summary=f"Curated {days}-day {cat} getaway to {dest.name} with verified stays, transfers, guided sightseeing, and optional celebration add-ons.",
            inclusions_json=["Handpicked accommodation", "Airport/station transfers", "Daily breakfast", "Local sightseeing tour", "24/7 TRIVANA trip support"],
            exclusions_json=["Personal expenses", "Travel insurance (optional add-on)", "Visa fee where applicable"],
            itinerary_json=[
                {"day": d_i + 1, "title": f"Day {d_i + 1}: {'Arrival & Check-in' if d_i == 0 else ('Departure' if d_i == days - 1 else f'Explore {dest.name} Highlights')}", "activities": [f"Curated {dest.name} experience #{d_i + 1}", "Local dining recommendation"]}
                for d_i in range(days)
            ],
            visa_note=dest.visa_info_note,
            is_last_minute=idx % 6 == 0,
            is_student_friendly=cat in ("student", "backpacking", "friends"),
            is_sample_data=True,
        ))

    # 8. Adventure Activities (40)
    extra_cities = ["Manali", "Goa", "Jaipur", "Udaipur", "Rishikesh", "Dubai", "Bali", "Thailand"]
    for idx in range(40):
        base_title, cat, base_city, dur, price, img = ACTIVITY_TEMPLATES[idx % len(ACTIVITY_TEMPLATES)]
        city = base_city if idx < len(ACTIVITY_TEMPLATES) else extra_cities[idx % len(extra_cities)]
        title = base_title if idx < len(ACTIVITY_TEMPLATES) else f"{base_title} — {city}"
        db.add(Activity(
            slug=f"{cat}-{city.lower().replace(' ', '-')}-{idx + 1}",
            title=title,
            category=cat,
            city=city,
            country=dest_map[city].country if city in dest_map else "India",
            duration_hours=dur,
            price_per_person_minor=price + (idx % 3) * 30000,
            rating=round(rng.uniform(4.4, 4.95), 2),
            review_count=rng.randint(18, 310),
            image_url=img,
            description=f"Guided {cat.replace('_', ' ')} experience in {city} led by certified local operators. Includes safety briefing and support. (Demo experience)",
            highlights_json=["Certified instructor", "Safety gear included", "Instant demo slot confirmation", "Flexible reschedule"],
            available_slots_json=["07:30 AM", "10:30 AM", "03:00 PM", "05:30 PM"],
            instant_booking=True,
            is_sample_data=True,
        ))

    # 9. Transportation Inventory (Flights, Trains, Buses, Cabs)
    routes = [
        ("Delhi", "Goa", 629900, 129900, 159900, 1899900),
        ("Mumbai", "Goa", 399900, 89900, 119900, 999900),
        ("Jaipur", "Manali", 749900, 149900, 139900, 1149900),
        ("Delhi", "Manali", 589900, 119900, 129900, 899900),
        ("Delhi", "Jaipur", 349900, 69900, 59900, 399900),
        ("Mumbai", "Dubai", 1749900, 0, 0, 0),
        ("Delhi", "Bali", 2499900, 0, 0, 0),
        ("Bengaluru", "Thailand", 1699900, 0, 0, 0),
        ("Delhi", "Udaipur", 489900, 99900, 109900, 849900),
        ("Delhi", "Kashmir", 679900, 139900, 0, 1299900),
    ]
    airlines = ["IndiGo Demo", "Air India Demo", "Vistara Demo", "Akasa Air Demo"]
    for idx, (orig, dest_city, f_price, t_price, b_price, c_price) in enumerate(routes):
        for k in range(3):
            dep_h = 6 + k * 5
            db.add(Transportation(
                mode="flight",
                provider_name=airlines[(idx + k) % len(airlines)],
                code=f"TRV-{100 + idx * 10 + k}",
                origin=orig,
                destination=dest_city,
                departure_time=f"{dep_h:02d}:{(k * 15):02d}",
                arrival_time=f"{(dep_h + 2) % 24:02d}:{(k * 15 + 20) % 60:02d}",
                duration_text=f"2h {15 + k * 10}m",
                travel_class="Economy" if k < 2 else "Business",
                stops=0 if k != 1 else 1,
                price_minor=f_price + (k * 120000 if k < 2 else f_price),
                seats_available=rng.randint(8, 42),
                refundable=k > 0,
                amenities_json=["Cabin bag 7kg", "Check-in 15kg", "Web check-in"],
                is_demo_inventory=True,
            ))
        if t_price:
            for k in range(2):
                db.add(Transportation(
                    mode="train",
                    provider_name="Rajdhani Express Demo" if k == 0 else "Vande Bharat Demo",
                    code=f"12{950 + idx * 2 + k}",
                    origin=orig,
                    destination=dest_city,
                    departure_time=f"{16 + k * 3:02d}:30",
                    arrival_time=f"{6 + k * 2:02d}:15",
                    duration_text="7h 45m" if k == 1 else "11h 45m",
                    travel_class="3AC" if k == 0 else "AC Chair Car",
                    stops=3,
                    price_minor=t_price + k * 40000,
                    seats_available=rng.randint(12, 68),
                    refundable=True,
                    amenities_json=["Charging point", "Meal option", "Bedding (AC)"],
                    is_demo_inventory=True,
                ))
        if b_price:
            db.add(Transportation(
                mode="bus",
                provider_name="ZingCoach Volvo A/C Demo",
                code=f"BUS-{300 + idx}",
                origin=orig,
                destination=dest_city,
                departure_time="21:30",
                arrival_time="08:00",
                duration_text="10h 30m",
                travel_class="A/C Sleeper (2+1)",
                stops=2,
                price_minor=b_price,
                seats_available=rng.randint(6, 26),
                refundable=True,
                amenities_json=["Blanket", "Wi-Fi", "Live tracking", "Water bottle"],
                is_demo_inventory=True,
            ))
        if c_price:
            for car, mult in [("Dzire Sedan", 1.0), ("Innova Crysta SUV", 1.45), ("Tempo Traveller 12-Seater", 2.1)]:
                db.add(Transportation(
                    mode="cab",
                    provider_name="TRIVANA Chauffeur Demo",
                    code=f"CAB-{idx}-{car.split()[0].upper()}",
                    origin=orig,
                    destination=dest_city,
                    departure_time="Flexible",
                    arrival_time="Door-to-door",
                    duration_text="Private transfer",
                    travel_class=car,
                    stops=0,
                    price_minor=int(c_price * mult),
                    seats_available=4,
                    refundable=True,
                    amenities_json=["Fuel & driver included", "AC vehicle", "Free 30-min wait"],
                    is_demo_inventory=True,
                ))

    # 10. Coupons & Offers
    coupons_seed = [
        ("TRIVANA15", "Flat 15% Off First Stay", "Save up to ₹5,000 on hotels, villas & resorts (demo).", "percent", 15, 500000, 300000, "hotel"),
        ("PARTY20", "20% Off Party Packages", "Applicable on private villa parties, DJ & decor bundles (demo).", "percent", 20, 800000, 1000000, "party"),
        ("FLYINTL", "₹4,000 Off International Trips", "Valid on Bali, Dubai, Thailand & Maldives packages (demo).", "flat", 400000, 400000, 2500000, "international"),
        ("STUDENT10", "Student Travel Pass 10% Off", "Special discount for verified student explorers (demo).", "percent", 10, 300000, 200000, "student"),
        ("WEEKEND1000", "₹1,000 Weekend Escape Bonus", "Flat off on 2-night weekend stays & cabs (demo).", "flat", 100000, 100000, 500000, "domestic"),
        ("BANKHDFC", "Instant 12% Bank Demo Offer", "Simulated card offer for checkout preview (demo).", "percent", 12, 450000, 600000, "bank"),
    ]
    for code, title, desc, dtype, dval, maxd, mind, cat in coupons_seed:
        db.add(Coupon(code=code, title=title, description=desc, discount_type=dtype, discount_value=dval, max_discount_minor=maxd, min_order_minor=mind, category=cat, is_demo=True, active=True))

    offers_seed = [
        ("Escape to the Hills — Flat 15% Off", "Manali, Shimla & Rishikesh stays", "domestic", "TRIVANA15", "DEMO • DOMESTIC", IMAGES["manali"]),
        ("International Beach Deals from ₹27,999", "Thailand, Bali & Maldives packages", "international", "FLYINTL", "DEMO • INTL", IMAGES["maldives"]),
        ("Private Villa Parties — Save 20%", "Bundle venue, DJ, cake & decor", "party", "PARTY20", "DEMO • PARTY", IMAGES["party2"]),
        ("Student Travel Pass Perks", "Extra 10% off college group getaways", "student", "STUDENT10", "DEMO • STUDENT", IMAGES["camping"]),
        ("Last-Minute Tonight Deals", "Same-day villas & Party Now slots", "last_minute", "WEEKEND1000", "DEMO • URGENT", IMAGES["villa1"]),
        ("Bank Card Instant Savings", "Preview 12% instant bank discount", "bank", "BANKHDFC", "DEMO • BANK", IMAGES["hotel2"]),
    ]
    for title, sub, cat, code, badge, img in offers_seed:
        db.add(Offer(title=title, subtitle=sub, category=cat, coupon_code=code, badge_text=badge, image_url=img, is_demo=True, active=True))

    # 11. Sample Reviews (clearly marked is_sample_data=True)
    reviews_seed = [
        ("Priya & Arjun K.", "Mumbai", "Bali", 5.0, "Our Bali pool villa and sunset yacht day came together in one checkout. TRIVA AI nailed the pacing without rushing us."),
        ("Devansh Rathore", "Jaipur", "Manali", 4.9, "Planned our 6-friend Manali trip plus a bonfire party right inside one group workspace. Splitting expenses saved so many awkward texts!"),
        ("Sneha Nair", "Bengaluru", "Goa", 4.8, "Booked a birthday villa party in North Goa on short notice with Party Now. Clear pricing, transparent sound timings, smooth setup."),
        ("Karan & Nisha", "Delhi", "Udaipur", 5.0, "From lakeside boutique hotel to rooftop anniversary decor and photographer — TRIVANA felt like having a concierge on speed dial."),
        ("Ritika Joshi", "Pune", "Dubai", 4.8, "Loved seeing honest visa links alongside the package cost breakdown instead of hidden surprises at checkout."),
    ]
    for name, city, dest_name, rating, comment in reviews_seed:
        db.add(Review(
            author_name=name,
            author_city=city,
            item_type="platform",
            item_id=0,
            destination_name=dest_name,
            rating=rating,
            comment=comment,
            verified_booking=False,
            is_sample_data=True,
            status="approved",
        ))

    # 12. Sample Group Trips
    cust = users_by_email["customer@trivana.demo"]
    g1 = Group(
        creator_user_id=cust.id,
        title="Manali Snow & Bonfire Crew",
        group_type="trip",
        destination="Manali",
        travel_dates_text="14 Jan – 18 Jan 2027",
        target_budget_minor=6000000,
        max_members=8,
        invite_code="MANALI27",
        is_public=True,
        is_verified_group=True,
        cover_image_url=IMAGES["manali"],
        description="6 friends from Jaipur heading for mountain villas, Solang Valley snow, cafes, and a private bonfire night. (Sample group)",
        shared_itinerary_json=[
            {"day": 1, "title": "Jaipur → Manali Overnight Drive & Check-in"},
            {"day": 2, "title": "Solang Valley Adventures & Old Manali Cafes"},
            {"day": 3, "title": "Private Mountain Villa Bonfire Party"},
            {"day": 4, "title": "Hadimba Temple & Return Departure"},
        ],
    )
    g2 = Group(
        creator_user_id=users_by_email["ananya@trivana.demo"].id,
        title="Goa Sunset Villa Birthday Bash",
        group_type="party",
        destination="Goa",
        travel_dates_text="05 Feb – 08 Feb 2027",
        target_budget_minor=9000000,
        max_members=10,
        invite_code="GOABASH",
        is_public=True,
        is_verified_group=True,
        cover_image_url=IMAGES["goa"],
        description="Celebrating Ananya's 25th at a private pool villa with sunset DJ, BBQ, and beach hopping. (Sample group)",
    )
    db.add_all([g1, g2])
    db.flush()

    members_g1 = [
        ("Aarav Sharma", "customer@trivana.demo", "organizer", 1000000, 1000000),
        ("Ananya Verma", "ananya@trivana.demo", "member", 1000000, 1000000),
        ("Kabir Mehta", "kabir@trivana.demo", "member", 1000000, 1000000),
        ("Riya Kapoor", "riya@trivana.demo", "member", 500000, 1000000),
        ("Vikram Joshi", "vikram@trivana.demo", "member", 0, 1000000),
        ("Neha Gupta", "neha@trivana.demo", "member", 1000000, 1000000),
    ]
    for mname, memail, role, paid, due in members_g1:
        db.add(GroupMember(group_id=g1.id, member_name=mname, member_email=memail, role=role, paid_share_minor=paid, due_share_minor=due))

    db.add_all([
        GroupMessage(group_id=g1.id, sender_name="Aarav Sharma", message="Vote on the Manali villa tonight so we can lock the 15-min hold!"),
        GroupMessage(group_id=g1.id, sender_name="Ananya Verma", message="I'm all in for the bonfire + acoustic guitarist package 🔥"),
        GroupMessage(group_id=g1.id, sender_name="Kabir Mehta", message="Paid my ₹10,000 share on the demo split link."),
    ])
    poll1 = GroupPoll(group_id=g1.id, category="hotel", question="Which stay should we book?", options_json=["Aurelia Mountain Pool Villa", "Solstice Alpine Resort", "Cedar View Cabin"])
    poll2 = GroupPoll(group_id=g2.id, category="activity", question="Which birthday vibe?", options_json=["Sunset Pool DJ + BBQ", "Private Yacht Party", "Beach Club Table"])
    db.add_all([poll1, poll2])
    db.flush()
    db.add_all([
        GroupVote(poll_id=poll1.id, voter_name="Aarav Sharma", option_text="Aurelia Mountain Pool Villa"),
        GroupVote(poll_id=poll1.id, voter_name="Ananya Verma", option_text="Aurelia Mountain Pool Villa"),
        GroupVote(poll_id=poll1.id, voter_name="Kabir Mehta", option_text="Solstice Alpine Resort"),
    ])
    db.add_all([
        Expense(group_id=g1.id, title="Tempo Traveller Advance", paid_by_name="Aarav Sharma", amount_minor=1200000, split_mode="equal", splits_json={"per_person_minor": 200000}),
        Expense(group_id=g1.id, title="Bonfire & BBQ Add-on", paid_by_name="Ananya Verma", amount_minor=600000, split_mode="equal", splits_json={"per_person_minor": 100000}),
    ])

    # 13. Sample Bookings for Customer & Analytics
    today = date.today()
    sample_bookings = [
        ("TRV-261201-DEMO01", cust.id, "property", created_props[0].name, "confirmed", today + timedelta(days=12), today + timedelta(days=15), 4, 2400000, 2400000),
        ("TRV-261202-DEMO02", cust.id, "party", "Neon Rooftop Birthday Bash — Jaipur", "confirmed", today + timedelta(days=20), today + timedelta(days=20), 25, 2999900, 2999900),
        ("TRV-261118-DEMO03", users_by_email["ananya@trivana.demo"].id, "package", "Bali Couple Escape — 5D/4N", "completed", today - timedelta(days=25), today - timedelta(days=20), 2, 7499800, 7499800),
        ("TRV-261210-DEMO04", users_by_email["kabir@trivana.demo"].id, "property", created_props[105].name, "partially_paid", today + timedelta(days=35), today + timedelta(days=38), 8, 4499700, 2000000),
        ("TRV-261212-DEMO05", cust.id, "activity", "Private Sunset Yacht Charter — Goa", "pending_payment", today + timedelta(days=40), today + timedelta(days=40), 6, 1899900, 0),
        ("TRV-261105-DEMO06", users_by_email["kabir@trivana.demo"].id, "property", created_props[12].name, "refund_pending", today - timedelta(days=5), today - timedelta(days=3), 2, 1199800, 1199800),
    ]
    for ref, uid, btype, title, status, ci, co, guests, sub, paid in sample_bookings:
        taxes = int(sub * 0.12)
        total = sub + taxes
        b = Booking(
            reference_code=ref,
            user_id=uid,
            booking_type=btype,
            title=title,
            status=status,
            check_in_date=ci,
            check_out_date=co,
            guests_count=guests,
            subtotal_minor=sub,
            taxes_minor=taxes,
            fees_minor=0,
            discount_minor=0,
            total_minor=total,
            paid_minor=min(paid, total) if paid else 0,
            currency="INR",
            is_demo_booking=True,
        )
        db.add(b)
        db.flush()
        db.add(BookingItem(booking_id=b.id, item_type=btype, item_ref_id=1, title=title, quantity=1, unit_price_minor=sub, total_price_minor=sub))
        if paid > 0:
            db.add(Payment(booking_id=b.id, user_id=uid, gateway="razorpay_sandbox", gateway_order_id=f"order_{ref}", gateway_payment_id=f"pay_{ref}", idempotency_key=f"idem_{ref}", method="upi", amount_minor=min(paid, total), status="succeeded", is_sandbox=True))
            db.add(Commission(booking_id=b.id, recipient_type="platform", rate_bps=1200, amount_minor=int(sub * 0.12)))
            db.add(Invoice(booking_id=b.id, invoice_number=f"INV-{ref}", subtotal_minor=sub, taxes_minor=taxes, discount_minor=0, total_minor=total))

    db.add_all([
        LoyaltyTransaction(user_id=cust.id, points=1500, tx_type="earn", description="Booking reward: TRV-261201-DEMO01"),
        LoyaltyTransaction(user_id=cust.id, points=950, tx_type="bonus", description="Welcome TRIVANA explorer bonus"),
        Notification(user_id=cust.id, title="Booking Confirmed (Demo)", message="Your Manali stay TRV-261201-DEMO01 is confirmed in demo mode.", category="booking"),
        Notification(user_id=cust.id, title="Group Poll Active", message="Ananya & Kabir voted in Manali Snow & Bonfire Crew.", category="group"),
    ])

    db.commit()
    return {
        "status": "seeded",
        "destinations": db.query(Destination).count(),
        "properties": db.query(Property).count(),
        "vendors": db.query(VendorProfile).count(),
        "packages": db.query(TravelPackage).count(),
        "activities": db.query(Activity).count(),
        "venues": db.query(EventVenue).count(),
    }
