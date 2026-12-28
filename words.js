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
  ['ένας πόρος', 'μία εικόνα'],
  ['τον πόρο', 'την εικόνα'],
  ['του επιλεγμένου πόρου', 'της επιλεγμένης εικόνας'],
  ['του πόρου', 'της εικόνας'],
  ['τον επιλεγμένο πόρο', 'την επιλεγμένη εικόνα'],
  ['τους επιλεγμένους {$count} πόρους', 'τις επιλεγμένες {$count} εικόνες'],
  ['Η αναφορά σε αυτόν', 'Η αναφορά σε αυτήν'],
  ['Οι αναφορές σε αυτόν', 'Οι αναφορές σε αυτήν'],
  ['επιλεγμένου πόρου', 'επιλεγμένης εικόνας'],
  ['επιλεγμένων πόρων', 'επιλεγμένων εικόνων'],
  ['όλους τους πόρους', 'όλες τις εικόνες'],
  ['τους σχετικούς πόρους', 'τις σχετικές εικόνες'],
  ['αυτούς τους πόρους', 'αυτές τις εικόνες'],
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

// What Sveltia says in its own terms, in the client's, as [Sveltia's, ours]. Whole strings only. Leaving without saving
// brings a notice, and the next visit an offer to restore: both name the changes "not saved", so they also make sense to
// someone who chose not to save. The demo's welcome says what a visitor can do there without naming Sveltia, and drops
// the hint to erase data in the settings, which a visitor doesn't see; short enough to fit the dialog without scrolling.
const greek = [
  ['Περιεχόμενα', 'Σελίδες', 'contents'],
  ['Το αντίγραφο ασφαλείας προσχεδίου αποθηκεύτηκε.', 'Οι αλλαγές δεν αποθηκεύτηκαν. Μπορείτε να τις επαναφέρετε την επόμενη φορά.'],
  ['Επαναφορά προσχεδίου', 'Επαναφορά αλλαγών;'],
  [
    'Αυτή η καταχώριση έχει ένα αντίγραφο ασφαλείας από τις {$datetime}. Θέλετε να επαναφέρετε το επεξεργασμένο προσχέδιο;',
    'Έχετε αλλαγές από τις {$datetime} που δεν αποθηκεύτηκαν.',
  ],
  ['Το αντίγραφο ασφαλείας προσχεδίου επαναφέρθηκε.', 'Οι αλλαγές επανήλθαν. Αποθηκεύστε για να δημοσιευτούν.'],
  ['Το αντίγραφο ασφαλείας προσχεδίου διαγράφηκε.', 'Οι αλλαγές απορρίφθηκαν.'],
  ['Παρακαλούμε εισαγάγετε ένα έγκυρο URL.', 'Ο σύνδεσμος πρέπει να αρχίζει με https://'],
  ['Παρακαλούμε εισαγάγετε μια έγκυρη διεύθυνση email.', 'Ελέγξτε τη διεύθυνση email, π.χ. info@example.gr'],
  // Warnings: a few words on what is wrong and what it stops.
  [
    'Είστε εκτός σύνδεσης. Μπορείτε να συνεχίσετε την επεξεργασία, αλλά οι αλλαγές σας δεν μπορούν να αποθηκευτούν μέχρι να συνδεθείτε ξανά στο διαδίκτυο.',
    'Είστε εκτός σύνδεσης. Δεν γίνεται αποθήκευση.',
  ],
  [
    'Είστε εκτός σύνδεσης. Το περιεχόμενο είναι από την τελευταία σας επίσκεψη και οι αλλαγές σας δεν μπορούν να αποθηκευτούν μέχρι να συνδεθείτε ξανά στο διαδίκτυο.',
    'Είστε εκτός σύνδεσης. Δεν γίνεται αποθήκευση.',
  ],
  ['Είστε εκτός σύνδεσης. Οι δυνατότητες που χρειάζονται σύνδεση στο διαδίκτυο δεν είναι διαθέσιμες.', 'Είστε εκτός σύνδεσης.'],
  ['Επανασύνδεση με το {$service}…', 'Επανασύνδεση…'],
  [
    'Δεν ήταν δυνατή η σύνδεση με το {$service}. Το περιεχόμενο είναι από την τελευταία σας επίσκεψη και οι αλλαγές σας δεν μπορούν ακόμη να αποθηκευτούν.',
    'Δεν υπάρχει σύνδεση. Δεν γίνεται αποθήκευση.',
  ],
  [
    'Ο χρήστης {$name} επεξεργάζεται αυτή την καταχώριση από τις {$time}, επομένως μπορείτε μόνο να την προβάλετε.',
    'Επεξεργάζεται τώρα τη σελίδα ο χρήστης {$name}.',
  ],
  ['Επεξεργάζεστε αυτή την καταχώριση σε άλλη καρτέλα, επομένως εδώ μπορείτε μόνο να την προβάλετε.', 'Η σελίδα είναι ανοιχτή σε άλλη καρτέλα.'],
  ['Ο χρήστης {$name} ανέλαβε αυτή την καταχώριση, επομένως τώρα μπορείτε μόνο να την προβάλετε.', 'Την επεξεργασία ανέλαβε ο χρήστης {$name}.'],
  ['Ο χρήστης {$name} άλλαξε αυτή την καταχώριση στις {$date}, αφού την ανοίξατε.', 'Ο χρήστης {$name} άλλαξε τη σελίδα.'],
  ['Αυτή η καταχώριση άλλαξε στο repository αφού την ανοίξατε.', 'Η σελίδα άλλαξε αφού την ανοίξατε.'],
  ['Αυτή η καταχώριση διαγράφηκε από το repository αφού την ανοίξατε.', 'Η σελίδα διαγράφηκε αφού την ανοίξατε.'],
  ['Αν αποθηκεύσετε τώρα, οι αλλαγές του άλλου χρήστη θα χαθούν.', 'Η αποθήκευση θα σβήσει εκείνες τις αλλαγές.'],
  ['Επαναφόρτωση καταχώρισης', 'Επαναφόρτωση'],
  ['Επικύρωση', 'Σφάλματα', 'title'],
  ['Επικύρωση', 'Έλεγχος ξανά', 'validate'],
  ['Καλώς ήρθατε στην επίδειξη του Sveltia CMS', 'Δοκιμάστε ελεύθερα', 'title'],
  [
    'Εξερευνήστε ελεύθερα το CMS και επεξεργαστείτε το δείγμα περιεχομένου. Οι αλλαγές σας αποθηκεύονται μόνο σε αυτό τον φυλλομετρητή. Τίποτα δεν δημοσιεύεται στο διαδίκτυο και κανείς άλλος δεν μπορεί να τις δει.',
    'Αλλάξτε τα κείμενα και τις εικόνες της σελίδας και δείτε αμέσως το αποτέλεσμα.',
    'description',
  ],
  [
    'Για να ξεκινήσετε από την αρχή με το αρχικό περιεχόμενο, επιλέξτε Διαγραφή όλων των δεδομένων στις Ρυθμίσεις > Διαχείριση δεδομένων.',
    'Οι αλλαγές μένουν μόνο σε αυτή τη συσκευή. Δεν δημοσιεύονται και δεν τις βλέπει κανείς άλλος.',
    'reset_hint',
  ],
  ['Ας ξεκινήσουμε', 'Ξεκινήστε', 'button_label'],
];
// What Sveltia has not translated yet, so its Greek shows it in English. Its own translation wins once there is one.
const untranslated = {
  close: 'Κλείσιμο',
  preview_file: 'Προεπισκόπηση: {$name}',
  search_in: 'Αναζήτηση σε',
  all_contents: 'Όλες οι σελίδες',
  search_all_contents: 'Αναζήτηση σε όλες τις σελίδες',
  search_all_assets: 'Αναζήτηση σε όλες τις εικόνες',
  searching_in_x: 'Αναζήτηση σε: {$target}.',
};
const english = [
  ['Contents', 'Pages', 'contents'],
  ['Assets', 'Images', 'assets'],
  ['All Contents', 'All Pages'],
  ['Search All Contents', 'Search All Pages'],
  ['Search All Assets', 'Search All Images'],
  ['Draft backup saved.', 'Changes not saved. You can restore them next time.'],
  ['Restore Draft', 'Restore Changes?'],
  ['This entry has a backup from {$datetime}. Do you want to restore the edited draft?', 'You have changes from {$datetime} that weren’t saved.'],
  ['Draft backup restored.', 'Changes restored. Save to publish them.'],
  ['Draft backup deleted.', 'Changes discarded.'],
  ['Please enter a valid URL.', 'The link must start with https://'],
  ['Please enter a valid email.', 'Check the email address, e.g. info@example.com'],
  [
    'You’re offline. You can keep editing, but your changes can’t be saved until you’re back online.',
    'You’re offline. Changes can’t be saved yet.',
  ],
  [
    'You’re offline. The content is from your last visit, and your changes can’t be saved until you’re back online.',
    'You’re offline. Changes can’t be saved yet.',
  ],
  ['You’re offline. Features that need an internet connection aren’t available.', 'You’re offline.'],
  ['Reconnecting to {$service}…', 'Reconnecting…'],
  [
    'Couldn’t connect to {$service}. The content is from your last visit, and your changes can’t be saved yet.',
    'No connection. Changes can’t be saved yet.',
  ],
  ['{$name} has been editing this entry since {$time}, so you can only view it.', '{$name} is editing this page.'],
  ['You’re editing this entry in another tab, so you can only view it here.', 'This page is open in another tab.'],
  ['{$name} took over this entry, so you can only view it now.', '{$name} took over editing.'],
  ['{$name} changed this entry on {$date}, after you opened it.', '{$name} changed this page.'],
  ['This entry has been changed in the repository after you opened it.', 'This page changed after you opened it.'],
  ['This entry has been deleted from the repository after you opened it.', 'This page was deleted after you opened it.'],
  ['If you save now, their changes will be lost.', 'Saving will erase those changes.'],
  ['Reload Entry', 'Reload'],
  ['Validation', 'Errors', 'title'],
  ['Validate', 'Check Again', 'validate'],
  ['Welcome to Sveltia CMS Demo', 'Try It Out', 'title'],
  [
    'Feel free to explore the CMS and edit the sample content. Your changes are only saved in this browser. Nothing is published online, and no one else can see them.',
    'Change the text and images on the page and see the result right away.',
    'description',
  ],
  [
    'To start over with the original content, select Erase All Data under Settings > Data Management.',
    'Your changes stay on this device. They are not published, and no one else can see them.',
    'reset_hint',
  ],
];
// A word used in several places is replaced only under its key. Locale files are JSON ("key":"…"), while American English
// is built into Sveltia's code (key:`…`).
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const reword = (code, words) =>
  words.reduce(
    (code, [from, to, key = '\\w+']) => code.replace(new RegExp(`(?<![\\w$])("?${key}"?:)(["\`])${escape(from)}\\2`, 'g'), (_, name, quote) => name + quote + to + quote),
    code,
  );

// Sveltia offers to switch to the browser's language, which for a Greek client with an English browser is a banner in
// English over the Greek CMS. The language stays a choice in the settings.
const languageOffer = /if\(await [\w$]+\(`newLanguageCta`\)\)return/;

export const clientWords = {
  name: 'sveltia-client-words',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('/@sveltia/cms/npm/') && code.includes('contents:`Contents`')) return reword(code, english).replace(languageOffer, 'return');
    // The words of the login Worker's part of the CMS, in a chunk of their own.
    if (id.includes('/@sveltia/cms/npm/') && code.includes('being_edited_by_you:`')) return reword(code, english);
    if (/\/@sveltia\/cms\/locales\/en-\w+\.json$/.test(id)) return reword(code, english);
    if (!id.endsWith('/@sveltia/cms/locales/el.json')) return;
    // First in the file: of two entries with one key, JSON keeps the last.
    code = reword(code, greek).replace('{', () => JSON.stringify(untranslated).replace(/}$/, ','));
    for (const [from, to] of photoPhrases) code = code.replaceAll(from, to);
    return code.replace(/(?<!\p{L})[Ππ]όρ(ος|ου|ο|οι|ων|ους)(?!\p{L})/gu, (word) => {
      const photo = photoWords[word.toLowerCase()];
      return word[0] === 'Π' ? photo[0].toUpperCase() + photo.slice(1) : photo;
    });
  },
};
