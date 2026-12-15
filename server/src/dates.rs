//! The few dates the server reads: the expected end of a maintenance (an ISO date set from the
//! administrator console), and the `Expires` attribute of the referral cookies.

use std::time::{Duration, SystemTime};

use time::format_description::well_known::Rfc3339;
use time::macros::format_description;
use time::{Date, OffsetDateTime, PrimitiveDateTime};

/// Reads an ISO 8601 date the way the console writes it: RFC 3339 with an offset or `Z`, or a
/// date and time without offset (read as UTC, the server's zone), or a plain date (UTC midnight,
/// as JavaScript reads it).
pub fn parse_iso(value: &str) -> Option<OffsetDateTime> {
    let value = value.trim();
    if let Ok(date) = OffsetDateTime::parse(value, &Rfc3339) {
        return Some(date);
    }
    let with_seconds = format_description!(
        "[year]-[month]-[day]T[hour]:[minute]:[second][optional [.[subsecond]]]"
    );
    let without_seconds = format_description!("[year]-[month]-[day]T[hour]:[minute]");
    if let Ok(date) = PrimitiveDateTime::parse(value, &with_seconds)
        .or_else(|_| PrimitiveDateTime::parse(value, &without_seconds))
    {
        return Some(date.assume_utc());
    }
    Date::parse(value, &format_description!("[year]-[month]-[day]"))
        .ok()
        .map(|date| date.midnight().assume_utc())
}

/// `Retry-After` of the maintenance answer (proxy.ts): the seconds left until the expected end,
/// at least 60; 600 when no end is set or it cannot be read.
pub fn retry_after(expected_end: Option<&str>, now: OffsetDateTime) -> i64 {
    let Some(value) = expected_end else {
        return 600;
    };
    match parse_iso(value) {
        Some(end) => {
            let millis = (end - now).whole_milliseconds() as f64;
            ((millis / 1000.0).round() as i64).max(60)
        }
        None => 600,
    }
}

/// The expected end when it is still to come (formatExpectedEnd shows nothing otherwise).
pub fn upcoming(expected_end: Option<&str>, now: OffsetDateTime) -> Option<&str> {
    let value = expected_end?;
    (parse_iso(value)? > now).then_some(value)
}

/// `Expires` of a cookie that lasts `max_age` seconds from now.
pub fn cookie_expires(max_age: u64) -> String {
    httpdate::fmt_http_date(SystemTime::now() + Duration::from_secs(max_age))
}

#[cfg(test)]
mod tests {
    use super::*;
    use time::macros::datetime;

    #[test]
    fn parses_console_dates() {
        assert_eq!(
            parse_iso("2030-01-02T03:04:05Z"),
            Some(datetime!(2030-01-02 03:04:05 UTC))
        );
        assert_eq!(
            parse_iso("2030-01-02T03:04:05.250+01:00"),
            Some(datetime!(2030-01-02 03:04:05.25 +01:00))
        );
        assert_eq!(
            parse_iso("2030-01-02T03:04"),
            Some(datetime!(2030-01-02 03:04 UTC))
        );
        assert_eq!(
            parse_iso("2030-01-02"),
            Some(datetime!(2030-01-02 0:00 UTC))
        );
        assert_eq!(parse_iso("soon"), None);
    }

    #[test]
    fn retry_after_rules() {
        let now = datetime!(2030-01-01 10:00 UTC);
        assert_eq!(retry_after(None, now), 600);
        assert_eq!(retry_after(Some("not a date"), now), 600);
        assert_eq!(retry_after(Some("2030-01-01T09:00:00Z"), now), 60);
        assert_eq!(retry_after(Some("2030-01-01T10:00:30Z"), now), 60);
        assert_eq!(retry_after(Some("2030-01-01T11:00:00Z"), now), 3600);
        assert_eq!(
            upcoming(Some("2030-01-01T11:00:00Z"), now),
            Some("2030-01-01T11:00:00Z")
        );
        assert_eq!(upcoming(Some("2030-01-01T09:00:00Z"), now), None);
    }
}
