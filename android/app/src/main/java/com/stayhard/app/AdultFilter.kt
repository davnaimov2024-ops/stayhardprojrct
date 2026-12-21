package com.stayhard.app

import android.content.Context
import android.provider.Settings

/**
 * Recognises adult sites and searches in a browser's address or search bar.
 * Matching is a plain substring test on lowercase text, so every entry is
 * chosen to be rare inside ordinary words (no bare "sex": Sussex, Essex).
 */
object AdultFilter {
    private val PATTERNS = listOf(
        // words, in any language the user types
        "porn", "порн", "порев", "nsfw", "hentai", "хентай", "xxx",
        "sex video", "секс видео", "секс-видео", "free sex", "голые девушки",
        // big sites
        "xvideos", "xnxx", "xhamster", "redtube", "youporn", "brazzers",
        "onlyfans", "fansly", "chaturbate", "spankbang", "eporner", "rule34",
        "nhentai", "stripchat", "bongacams", "livejasmin", "cam4.", "beeg.com",
        "tnaflix", "motherless", "fapello", "erome.com", "hqporner", "sex.com",
        "porno365", "pornolab", "rusporn", "xcadr", "ebalovo",
    )

    fun matches(text: String): Boolean {
        val t = text.lowercase()
        return PATTERNS.any { t.contains(it) }
    }

    /** Cloudflare's free resolver that refuses to resolve adult and malware sites. */
    const val FAMILY_DNS = "family.cloudflare-dns.com"

    private val FAMILY_HOSTS = listOf(
        "family.cloudflare-dns.com",
        "family.adguard-dns.com",
        "family-filter-dns.cleanbrowsing.org",
        "adult-filter-dns.cleanbrowsing.org",
    )

    /** True when the phone's Private DNS points at a known adult-blocking resolver. */
    fun familyDnsOn(c: Context): Boolean = try {
        val mode = Settings.Global.getString(c.contentResolver, "private_dns_mode")
        val host = Settings.Global.getString(c.contentResolver, "private_dns_specifier") ?: ""
        mode == "hostname" && FAMILY_HOSTS.any { host.trim().lowercase() == it }
    } catch (e: Exception) {
        false
    }
}
