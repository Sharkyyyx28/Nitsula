export function classifyQuery(messageText) {
  const text = messageText.toLowerCase();

  const complaintKeywords = ['not working', 'broken', 'issue', 'problem', 'unhappy', 'disappointed', 'worst', 'bad', 'dirty', 'no hot water', 'ac not', 'noise', 'complaint', 'refund', 'unacceptable'];
  if (complaintKeywords.some(kw => text.includes(kw))) {
    return 'complaint';
  }

  const availabilityKeywords = ['available', 'availability', 'free', 'vacant', 'open', 'book', 'dates', 'april', 'may', 'june', 'july', 'arrive', 'stay'];
  const fromToRegex = /from.*to/i;
  if (availabilityKeywords.some(kw => text.includes(kw)) || fromToRegex.test(text)) {
    return 'pre_sales_availability';
  }

  const pricingKeywords = ['rate', 'price', 'cost', 'charge', 'how much', 'per night', 'adults', 'total', 'quote'];
  if (pricingKeywords.some(kw => text.includes(kw))) {
    return 'pre_sales_pricing';
  }

  const checkinKeywords = ['check-in', 'check in', 'checkout', 'check out', 'wifi', 'wi-fi', 'password', 'key', 'access', 'arrive', 'time', 'what time'];
  if (checkinKeywords.some(kw => text.includes(kw))) {
    return 'post_sales_checkin';
  }

  const specialKeywords = ['early', 'late', 'airport', 'transfer', 'pickup', 'drop', 'arrange', 'birthday', 'anniversary', 'surprise', 'extra bed', 'cot'];
  if (specialKeywords.some(kw => text.includes(kw))) {
    return 'special_request';
  }

  return 'general_enquiry';
}

