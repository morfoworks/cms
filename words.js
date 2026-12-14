// Sveltia's Greek calls uploads "πόροι" (assets) and "αρχεία" (files); a client's are only photos, so the CMS says
// "εικόνες" and never hints that video or sound would upload. Whole phrases first, where the article changes
// with the gender (ο πόρος, η εικόνα), then each remaining form of the word.
const photoPhrases = [
  ['Αυτός ο πόρος', 'Αυτή η εικόνα'],
  ['αυτόν τον πόρο', 'αυτή την εικόνα'],
  ['επειδή τον χρησιμοποιούν', 'επειδή τη χρησιμοποιούν'],
  ['που τον χρησιμοποιούν', 'που τη χρησιμοποιούν'],
  ['που τον χρησιμοποιεί', 'που τη χρησιμοποιεί'],
  ['που τους χρησιμοποιούν', 'που τις χρησιμοποιούν'],
  ['έγκυρα χωρίς αυτόν', 'έγκυρα χωρίς αυτήν'],
  ['έγκυρα χωρίς αυτούς', 'έγκυρα χωρίς αυτές'],
  ['Αυτοί οι πόροι', 'Αυτές οι εικόνες'],
  ['τους {$count} πόρους', 'τις {$count} εικόνες'],
  ['έναν πόρο.', 'μία εικόνα.'],
  ['τον πόρο', 'την εικόνα'],
  ['του επιλεγμένου πόρου', 'της επιλεγμένης εικόνας'],
  ['του πόρου', 'της εικόνας'],
  ['τον επιλεγμένο πόρο', 'την επιλεγμένη εικόνα'],
  ['τους επιλεγμένους πόρους', 'τις επιλεγμένες εικόνες'],
  ['επιλεγμένου πόρου', 'επιλεγμένης εικόνας'],
  ['επιλεγμένων πόρων', 'επιλεγμένων εικόνων'],
  ['όλους τους πόρους', 'όλες τις εικόνες'],
  ['τους σχετικούς πόρους', 'τις σχετικές εικόνες'],
  ['τους πόρους', 'τις εικόνες'],
  ['Ο πόρος', 'Η εικόνα'],
  ['Κανένας πόρος', 'Καμία εικόνα'],
  ['Όλοι οι πόροι', 'Όλες οι εικόνες'],
  ['Γενικοί πόροι', 'Εικόνες'],
  ['Προηγούμενος πόρος', 'Προηγούμενη εικόνα'],
  ['Επόμενος πόρος', 'Επόμενη εικόνα'],
  ['έναν πόρο για να δείτε τις πληροφορίες του', 'μια εικόνα για να δείτε τις πληροφορίες της'],
  ['άλλον πόρο', 'άλλη εικόνα'],
  ['νέων πόρων', 'εικόνων'],
  ['Βιβλιοθήκη πόρων', 'Εικόνες'],
  ['βιβλιοθήκης πόρων', 'εικόνων'],
  ['ένα αρχείο εδώ', 'μια εικόνα εδώ'],
  ['αρχεία εδώ', 'εικόνες εδώ'],
  ['Επιλογή αρχείου', 'Επιλογή εικόνας'],
  ['Επιλογή αρχείων', 'Επιλογή εικόνων'],
  ['Δεν βρέθηκαν αρχεία', 'Δεν βρέθηκαν εικόνες'],
  ['Μεταφόρτωση αρχείων', 'Μεταφόρτωση εικόνων'],
];
const photoWords = { πόρος: 'εικόνα', πόρου: 'εικόνας', πόρο: 'εικόνα', πόροι: 'εικόνες', πόρων: 'εικόνων', πόρους: 'εικόνες' };
// The top bar's switch between the pages and the photos, named for what a client has rather than Sveltia's
// "Περιεχόμενα" and "Contents" / "Assets". English is built into one of Sveltia's code chunks rather than a locale file; if
// either string ever moves, the switch just keeps Sveltia's words.
const englishSwitch = ['contents:`Contents`,assets:`Assets`', 'contents:`Pages`,assets:`Images`'];
export const clientWords = {
  name: 'sveltia-client-words',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('/@sveltia/cms/npm/') && code.includes(englishSwitch[0])) return code.replace(...englishSwitch);
    if (!id.endsWith('/@sveltia/cms/locales/el.json')) return;
    code = code.replace(/"contents":"[^"]*"/, '"contents":"Σελίδες"');
    for (const [from, to] of photoPhrases) code = code.replaceAll(from, to);
    return code.replace(/(?<!\p{L})[Ππ]όρ(ος|ου|ο|οι|ων|ους)(?!\p{L})/gu, (word) => {
      const photo = photoWords[word.toLowerCase()];
      return word[0] === 'Π' ? photo[0].toUpperCase() + photo.slice(1) : photo;
    });
  },
};
