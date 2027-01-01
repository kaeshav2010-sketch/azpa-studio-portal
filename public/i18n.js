/* AZPA Studio Staff Connect - Multilingual UI (non-destructive, client-side)
   Languages: English (default), Tamil (ta), Telugu (te), Kannada (kn), Malayalam (ml)
   - Only changes text nodes, placeholders and title tooltips. Never changes element IDs, classes, event handlers or form field values.
   - Original English text is remembered per node, so switching back to English restores exact text. */
(function () {
  'use strict';

  const LANGS = [
    { code: 'en', label: 'English', name: 'English' },
    { code: 'ta', label: 'தமிழ்', name: 'Tamil' },
    { code: 'te', label: 'తెలుగు', name: 'Telugu' },
    { code: 'kn', label: 'ಕನ್ನಡ', name: 'Kannada' },
    { code: 'ml', label: 'മലയാളം', name: 'Malayalam' }
  ];

  const DICT = {
    ta: {
      'Welcome': 'வணக்கம்', 'Home': 'முகப்பு', 'Back': 'திரும்பு', 'Login': 'உள்நுழைவு', 'Logout': 'வெளியேறு',
      'Name': 'பெயர்', 'Full name': 'முழுப் பெயர்', 'Password': 'கடவுச்சொல்', 'User ID': 'பயனர் அடையாளம்',
      'My Workspace': 'என் பணியிடம்', 'My Timetable': 'என் கால அட்டவணை', 'Primary Duties': 'முதன்மைக் கடமைகள்',
      'Primary duties': 'முதன்மைக் கடமைகள்', 'Duties': 'கடமைகள்', 'Today\'s Checklist': 'இன்றைய சரிபார்ப்பு பட்டியல்',
      'Messages': 'செய்திகள்', 'Message': 'செய்தி', 'Messages & Tasks': 'செய்திகள் மற்றும் பணிகள்',
      'Messages & Assign Tasks': 'செய்திகள் மற்றும் பணிகள் ஒதுக்கீடு', 'Announcements': 'அறிவிப்புகள்',
      'Announcements & Office Notices': 'அறிவிப்புகள் மற்றும் அலுவலக அறிவித்தல்கள்', 'Notes to Admin': 'நிர்வாகத்திடம் குறிப்புகள்',
      'My Profile': 'என் சுயவிவரம்', 'Profile': 'சுயவிவரம்', 'Profile (fixed)': 'சுயவிவரம் (நிலையானது)',
      'Profile summary': 'சுயவிவரச் சுருக்கம்', 'Info': 'தகவல்', 'Send': 'அனுப்பு', 'Send a note to Admin': 'நிர்வாகத்திடம் குறிப்பு அனுப்பு',
      'Send to Admin': 'நிர்வாகத்திடம் அனுப்பு', 'My recent notes': 'எனது சமீபத்திய குறிப்புகள்', 'Notes and issues sent by staff from their portal.': 'ஊழியர்கள் தங்கள் தளத்திலிருந்து அனுப்பிய குறிப்புகளும் சிக்கல்களும்.',
      'Refresh': 'புதுப்பிக்கவும்', 'Cancel': 'ரத்து செய்', 'Save': 'சேமிக்கவும்', 'Edit': 'திருத்து', 'Delete': 'நீக்கு', 'Add': 'சேர்',
      'Clear': 'அழி', 'Clear Grid': 'அட்டவணையை அழி', 'Copy': 'நகல்', 'Copy from:': 'இங்கிருந்து நகலெடு:', 'Close': 'மூடு',
      'Status': 'நிலை', 'Date': 'தேதி', 'Priority': 'முன்னுரிமை', 'High': 'அதிக', 'High priority': 'அதிக முன்னுரிமை', 'Normal': 'சாதாரணம்',
      'Important': 'முக்கியம்', 'Open': 'திறந்துள்ளது', 'In progress': 'செயல்பாட்டில்', 'Done': 'முடிந்தது', 'Mark done': 'முடிந்ததாகக் குறிக்க',
      'Mark duties as completed for today.': 'இன்றைய கடமைகளை முடிந்ததாகக் குறிக்கவும்.', 'Resolved': 'தீர்க்கப்பட்டது',
      'Assigned': 'ஒதுக்கப்பட்டது', 'Assigned to me': 'எனக்கு ஒதுக்கப்பட்டவை', 'Assigned by me': 'நான் ஒதுக்கியவை',
      'Assigned via messaging': 'செய்தியின் மூலம் ஒதுக்கப்பட்டவை', 'Assigned by Admin / ACO / VP / Principal. Updates appear here automatically.': 'நிர்வாகம் / ACO / VP / தலைமை ஆசிரியர் ஒதுக்கியவை. புதுப்பிப்புகள் தானாக இங்கே தோன்றும்.',
      'Pending': 'நிலுவையில்', 'Active': 'செயலில்', 'Inactive': 'செயலற்ற', 'Hidden': 'மறைக்கப்பட்டது', 'Present': 'வந்துள்ளார்', 'Absent': 'வரவில்லை',
      'Description': 'விளக்கம்', 'Details': 'விவரங்கள்', 'Due date': 'கடைசி நாள்', 'From': 'இருந்து', 'To': 'வரை', 'Target': 'இலக்கு',
      'Target profile': 'இலக்கு சுயவிவரம்', 'Action': 'செயல்', 'Actions': 'செயல்கள்', 'Role': 'பணி / பொறுப்பு', 'Sort order': 'வரிசை எண்',
      'All': 'அனைத்தும்', 'All profiles': 'அனைத்து சுயவிவரங்களும்', 'All departments': 'அனைத்து துறைகளும்', 'All People': 'அனைத்து நபர்களும்',
      'Staff': 'ஊழியர்கள்', 'Staff accounts': 'ஊழியர் கணக்குகள்', 'Manage Staff': 'ஊழியர்களை நிர்வகி', 'Staff Notes': 'ஊழியர் குறிப்புகள்',
      'Staff notes & reports': 'ஊழியர் குறிப்புகள் மற்றும் அறிக்கைகள்', 'Staff and duty counts by profile (including Transport Incharge).': 'சுயவிவரம் வாரியாக ஊழியர் மற்றும் கடமை எண்ணிக்கை (போக்குவரத்து பொறுப்பாளர் உட்பட).',
      'Create staff account': 'ஊழியர் கணக்கை உருவாக்கு', 'Create User ID and Password under one of the five fixed profiles.': 'ஐந்து நிலையான சுயவிவரங்களில் ஒன்றுக்கு பயனர் அடையாளமும் கடவுச்சொல்லும் உருவாக்கவும்.',
      'Add staff account': 'ஊழியர் கணக்கைச் சேர்', 'Add duty': 'கடமையைச் சேர்', 'Add / edit primary duty': 'முதன்மைக் கடமையைச் சேர் / திருத்து', 'Duty title': 'கடமையின் தலைப்பு',
      'Add / Edit Primary Duty': 'முதன்மைக் கடமையைச் சேர் / திருத்து', 'Reset password': 'கடவுச்சொல்லை மீட்டமை',
      'People & Chats': 'நபர்கள் மற்றும் உரையாடல்கள்', 'Chats': 'உரையாடல்கள்', 'Cross-department Messaging': 'துறைகளுக்கு இடையிலான செய்திய交换', 'Cross-department messaging:': 'துறைகளுக்கு இடையிலான செய்தி:',
      'Every staff member and leader can message any person in any department directly.': 'ஒவ்வொரு ஊழியரும் நிர்வாகியும் எந்தத் துறையிலும் எந்த நபருக்கும் நேரடியாக செய்தி அனுப்பலாம்.',
      'Dedicated task column inside Messages to assign, track and complete tasks.': 'பணிகளை ஒதுக்க, கண்காணிக்க மற்றும் முடிக்க செய்திகளுக்குள் தனி பணி பகுதி உள்ளது.',
      'Enter message and click Send': 'செய்தியை உள்ளிட்டு அனுப்பு என்பதைக் கிளிக் செய்யவும்', 'Messages are delivered live across departments.': 'செய்திகள் துறைகளுக்கு இடையே நேரடியாக வழங்கப்படும்.',
      'Choose any person from any department on the left to chat. Use the': 'உரையாட இடது புறம் உள்ள எந்தத் துறையிலிருந்தும் ஒரு நபரைத் தேர்ந்தெடுக்கவும். பயன்படுத்தவும்',
      'Select a person': 'ஒரு நபரைத் தேர்ந்தெடுக்கவும்', 'Select a person to view tasks with them.': 'அவருடனான பணிகளைக் காண ஒரு நபரைத் தேர்ந்தெடுக்கவும்.',
      'Assign Task': 'பணி ஒதுக்கு', 'Assign task': 'பணி ஒதுக்கு', 'Assign a task to any person': 'எந்த நபருக்கும் பணி ஒதுக்கு', 'Assign to person': 'நபருக்கு ஒதுக்கு',
      'Assign Task in Messaging': 'செய்தியில் பணி ஒதுக்கீடு', 'Show task card in chat': 'அரட்டையில் பணி அட்டையைக் காட்டு', 'My open tasks': 'எனது திறந்த பணிகள்',
      'Open tasks': 'திறந்த பணிகள்', 'Completed tasks': 'முடிக்கப்பட்ட பணிகள்', 'Tasks assigned to me (from Messages)': 'எனக்கு ஒதுக்கப்பட்ட பணிகள் (செய்திகளிலிருந்து)',
      'Tasks given to you by colleagues or leadership inside Messaging.': 'செய்தியில் சக ஊழியர்கள் அல்லது நிர்வாகம் உங்களுக்கு கொடுத்த பணிகள்.', 'Open Messages': 'செய்திகளைத் திற',
      'My recent notes': 'எனது சமீபத்திய குறிப்புகள்', 'Notes': 'குறிப்புகள்', 'Note': 'குறிப்பு', 'Note to admin': 'நிர்வாகத்திற்கு குறிப்பு',
      'Post announcement': 'அறிவிப்பை வெளியிடு', 'Post Notice': 'அறிவிப்பை இடு', 'Send a general notice to all profiles or one specific profile.': 'அனைத்து சுயவிவரங்களுக்கும் அல்லது ஒரு குறிப்பிட்ட சுயவிவரத்திற்கும் பொது அறிவிப்பை அனுப்பவும்.',
      'Notice': 'அறிவித்தல்', 'Office': 'அலுவலகம்', 'Offices': 'அலுவலகங்கள்', 'Admin Office': 'நிர்வாக அலுவலகம்', 'ACO Office': 'ACO அலுவலகம்', 'Principal Office': 'தலைமை ஆசிரியர் அலுவலகம்',
      'Leadership Offices (Admin · ACO · VP · Principal)': 'தலைமை அலுவலகங்கள் (நிர்வாகம் · ACO · VP · தலைமை ஆசிரியர்)',
      'Quick access to office notices and academic coordination.': 'அலுவலக அறிவித்தல்கள் மற்றும் கற்கை ஒருங்கிணைப்புக்கு விரைவான அணுகல்.',
      'Open Offices': 'அலுவலகங்களைத் திற', 'Post Office Notice': 'அலுவலக அறிவித்தலை வெளியிடு', 'Publish Office Notice': 'அலுவலக அறிவித்தலை வெளியிடு',
      'Publish a notice in the name of ACO, VP, Principal or Admin office.': 'ACO, VP, தலைமை ஆசிரியர் அல்லது நிர்வாக அலுவலகத்தின் பெயரில் அறிவித்தலை வெளியிடவும்.',
      'Manage active notices and office notices.': 'செயலில் உள்ள அறிவிப்புகள் மற்றும் அலுவலக அறிவித்தல்களை நிர்வகிக்கவும்.',
      'Office Notices Published': 'வெளியிடப்பட்ட அலுவலக அறிவித்தல்கள்', 'Recent notices from leadership offices.': 'தலைமை அலுவலகங்களின் சமீபத்திய அறிவித்தல்கள்.',
      'Overview': 'மேலோட்டம்', 'Active staff': 'செயலில் உள்ள ஊழியர்கள்', 'Active duties': 'செயலில் உள்ள கடமைகள்', 'Active assigned classes': 'செயலில் ஒதுக்கப்பட்ட வகுப்புகள்',
      'Across all 5 profiles': 'அனைத்து 5 சுயவிவரங்களிலும்', 'Primary duties assigned': 'ஒதுக்கப்பட்ட முதன்மைக் கடமைகள்', 'Substitutions today': 'இன்றைய பதிலி வகுப்புகள்',
      'Leadership Accounts (Admin / ACO / VP / Principal)': 'தலைமை கணக்குகள் (நிர்வாகம் / ACO / VP / தலைமை ஆசிரியர்)',
      'Create or manage login accounts for leadership offices.': 'தலைமை அலுவலகங்களுக்கான உள்நுழைவு கணக்குகளை உருவாக்கவும் அல்லது நிர்வகிக்கவும்.',
      'Reports awaiting review': 'மதிப்பாய்வுக்காக காத்திருக்கும் அறிக்கைகள்', 'Open staff notes': 'திறந்த ஊழியர் குறிப்புகள்', 'Admin': 'நிர்வாகம்',
      'Admin / ACO / VP / Principal': 'நிர்வாகம் / ACO / VP / தலைமை ஆசிரியர்', 'Admin / ACO / VP / Principal Login': 'நிர்வாகம் / ACO / VP / தலைமை ஆசிரியர் உள்நுழைவு',
      'Admin · ACO · VP · Principal': 'நிர்வாகம் · ACO · VP · தலைமை ஆசிரியர்', 'Administration Login': 'நிர்வாக உள்நுழைவு', 'Login to Administration': 'நிர்வாகத்தில் உள்நுழையவும்',
      'Principal': 'தலைமை ஆசிரியர்', 'Primary Timetable': 'முதன்மை கால அட்டவணை', 'Primary Timetable (Regular)': 'முதன்மை கால அட்டவணை (வழக்கமான)',
      'Primary (Regular) Weekly Timetable': 'முதன்மை (வழக்கமான) வாராந்திர கால அட்டவணை', 'Primary Timetable Assignment': 'முதன்மை கால அட்டவணை ஒதுக்கீடு',
      'Admin-assigned': 'நிர்வாகம் ஒதுக்கியது', 'Admin-assigned primary timetable on each teacher\'s front page.': 'ஒவ்வொரு ஆசிரியரின் முதல் பக்கத்திலும் நிர்வாகம் ஒதுக்கிய கால அட்டவணை.',
      'Primary timetable assigned by administration, with today\'s substitutions.': 'நிர்வாகம் ஒதுக்கிய முதன்மை கால அட்டவணை மற்றும் இன்றைய பதிலி வகுப்புகள்.',
      'No class scheduled': 'வகுப்பு நிர்ணயிக்கப்படவில்லை', 'Free period': 'காலி நேரம்', 'Free period (no class)': 'காலி நேரம் (வகுப்பு இல்லை)',
      'Regular class': 'வழக்கமான வகுப்பு', 'Regular Class (Absent Teacher)': 'வழக்கமான வகுப்பு (வராத ஆசிரியர்)', 'Cover': 'பதிலி',
      'Period / Time': 'நேரம் / காலம்', 'Slot': 'நேரப் பகுதி', 'Slot Status': 'நேரப் பகுதி நிலை', 'Remaining': 'மீதமுள்ளவை', 'Remaining slots (by time)': 'மீதமுள்ள நேரங்கள் (நேர வரிசைப்படி)',
      'No remaining slots in the selected range.': 'தேர்ந்தெடுத்த எல்லையில் மீதம் நேரம் இல்லை.', 'All slots of the day': 'அன்றைய அனைத்து நேரங்கள்',
      'Show All Slots of the Day': 'அன்றைய அனைத்து நேரங்களையும் காட்டு', 'Plan slots': 'நேரங்களைத் திட்டமிடு', 'Save Primary Timetable': 'முதன்மை கால அட்டவணையைச் சேமி',
      'Save Substitution Assignments': 'பதிலி ஒதுக்கீடுகளைச் சேமி', 'Substitution': 'பதிலி வகுப்பு', 'Daily Substitution': 'தினசரி பதிலி வகுப்பு',
      'Daily Substitution Summary': 'தினசரி பதிலி சுருக்கம்', 'Absence & Substitution': 'ஆசிரியர் வருகையின்மை & பதிலி வகுப்பு',
      'Absence & Same-Day Substitution': 'ஆசிரியர் வருகையின்மை & அன்றைய பதிலி வகுப்பு', 'Substitution Planner — Remaining Slots of the Day': 'பதிலி வகுப்பு திட்டம் — அன்றைய மீதமுள்ள நேரங்கள்',
      'Assign Substitute Teacher': 'பதிலி ஆசிரியரை ஒதுக்கு', 'Auto-pick Free Teachers': 'சுதந்திர ஆசிரியர்களை தானாக தேர்ந்தெடு', '-- Choose substitute --': '-- பதிலி ஆசிரியரைத் தேர்ந்தெடுக்கவும் --',
      'Mark substitution done': 'பதிலி முடிந்ததாகக் குறிக்க', 'Marked absent today': 'இன்று வரவில்லை எனக் குறிக்கப்பட்டது',
      'Mark an absent teacher and assign substitutes on their regular timetable for today\'s remaining slots.': 'வராத ஆசிரியரைக் குறித்து, இன்றைய மீதமுள்ள நேரங்களுக்கு பதிலி ஆசிரியர்களை ஒதுக்கவும்.',
      'Open Substitution Planner': 'பதிலி திட்டத்தைத் திற', 'Absent teachers and substitution cover for today.': 'இன்று வராத ஆசிரியர்கள் மற்றும் பதிலி ஒதுக்கீடு.',
      'Regular timetable day:': 'வழக்கமான கால அட்டவணை நாள்:', 'Reopen': 'மீண்டும் திற', 'Cancelled': 'ரத்து செய்யப்பட்டது', 'Current Assignment': 'தற்போதைய ஒதுக்கீடு',
      'Admin can add and modify duties for each fixed profile.': 'ஒவ்வொரு நிலையான சுயவிவரத்திற்கும் நிர்வாகம் கடமைகளைச் சேர்க்கவும் மாற்றவும் முடியும்.',
      'Open My Timetable': 'என் கால அட்டவணையைத் திற', 'Select': 'தேர்ந்தெடு', 'Start': 'தொடங்கு', 'Showing': 'காட்டப்படுபவை', 'From Period 1': 'நேரம் 1 முதல்', 'From Period 2': 'நேரம் 2 முதல்', 'From Period 3': 'நேரம் 3 முதல்', 'From Period 4': 'நேரம் 4 முதல்', 'From Period 5': 'நேரம் 5 முதல்', 'From Period 6': 'நேரம் 6 முதல்', 'From Period 7': 'நேரம் 7 முதல்', 'From Period 8': 'நேரம் 8 முதல்',
      'Live': 'நேரடி', 'Loading...': 'ஏற்றுகிறது...', 'Select your name': 'உங்கள் பெயரைத் தேர்ந்தெடுக்கவும்',
      'Select your name and enter your credentials.': 'உங்கள் பெயரைத் தேர்ந்தெடுத்து உங்கள் சான்றுகளை உள்ளிடவும்.',
      'Select your name and enter your User ID and Password.': 'உங்கள் பெயரைத் தேர்ந்தெடுத்து உங்கள் பயனர் அடையாளம் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.',
      'Enter your User ID': 'உங்கள் பயனர் அடையாளத்தை உள்ளிடவும்', 'Enter your password': 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',
      'No staff registered yet (contact admin)': 'இன்னும் ஊழியர்கள் பதிவு செய்யப்படவில்லை (நிர்வாகத்தைத் தொடர்பு கொள்ளவும்)',
      'Please select your name.': 'தயவுசெய்து உங்கள் பெயரைத் தேர்ந்தெடுக்கவும்.', 'You': 'நீங்கள்',
      'No announcements yet.': 'இன்னும் அறிவிப்புகள் இல்லை.', 'No announcements right now.': 'தற்போது அறிவிப்புகள் இல்லை.',
      'No primary duties assigned yet. Please contact admin.': 'முதன்மைக் கடமைகள் இன்னும் ஒதுக்கப்படவில்லை. நிர்வாகத்தைத் தொடர்பு கொள்ளவும்.',
      'No duties for this profile yet. Add the first duty.': 'இந்த சுயவிவரத்திற்கு இன்னும் கடமைகள் இல்லை. முதல் கடமையைச் சேர்க்கவும்.',
      'No active duties to check today.': 'இன்று சரிபார்க்க செயலில் உள்ள கடமைகள் இல்லை.', 'No tasks assigned to you yet.': 'உங்களுக்கு இன்னும் பணிகள் ஒதுக்கப்படவில்லை.',
      'No tasks in this list.': 'இந்தப் பட்டியலில் பணிகள் இல்லை.', 'No active chats yet. Use “All People” to start one.': 'இன்னும் உரையாடல்கள் இல்லை. தொடங்க “All People” (அனைத்து நபர்கள்) பயன்படுத்தவும்.',
      'No people available': 'நபர்கள் இல்லை', 'No people match your search.': 'உங்கள் தேடலுக்கு பொருந்தும் நபர்கள் இல்லை.',
      'No staff accounts found.': 'ஊழியர் கணக்குகள் எதுவும் இல்லை.', 'No staff notes in this view.': 'இந்தப் பார்வையில் ஊழியர் குறிப்புகள் இல்லை.',
      'No active Teaching Staffs found.': 'செயலில் உள்ள ஆசிரியர்கள் எவரும் இல்லை.', 'No active teachers': 'செயலில் உள்ள ஆசிரியர்கள் இல்லை',
      'No data.': 'தரவு இல்லை.', 'None assigned': 'ஒதுக்கப்படவில்லை', 'No office notices published yet.': 'இன்னும் அலுவலக அறிவித்தல்கள் வெளியிடப்படவில்லை.',
      'No office notices posted yet from ACO, VP or Principal.': 'ACO, VP அல்லது தலைமை ஆசிரியரிடமிருந்து இன்னும் அலுவலக அறிவித்தல்கள் இல்லை.',
      'No substitutions recorded for this date.': 'இந்த தேதிக்கு பதிலி வகுப்புகள் பதிவு செய்யப்படவில்லை.',
      'All substitutions recorded for the selected date.': 'தேர்ந்தெடுத்த தேதிக்குப் பதிவு செய்யப்பட்ட அனைத்து பதிலி வகுப்புகளும்.',
      'No teacher absences marked today. Open Absence & Substitution to mark an absent teacher.': 'இன்று ஆசிரியர்கள் வராததாகக் குறிக்கப்படவில்லை. வராத ஆசிரியரைக் குறிக்க வருகையின்மை & பதிலி வகுப்பைத் திறவும்.',
      'Security': 'பாதுகாப்பு', 'Teaching Staffs': 'ஆசிரியர்கள்', 'Non-Teaching Staffs': 'பாடமல்லாத பணியாளர்கள்', 'Receptionists': 'வரவேற்புப் பணியாளர்கள்', 'Transport Incharge': 'போக்குவரத்துப் பொறுப்பாளர்',
      'Security Login': 'பாதுகாப்பு உள்நுழைவு', 'Teaching Staffs Login': 'ஆசிரியர் உள்நுழைவு', 'Non-Teaching Staffs Login': 'பாடமல்லாத பணியாளர் உள்நுழைவு', 'Receptionists Login': 'வரவேற்புப் பணியாளர் உள்நுழைவு', 'Transport Incharge Login': 'போக்குவரத்துப் பொறுப்பாளர் உள்நுழைவு',
      'AZPA Studio — Staff Connect': 'AZPA ஸ்டுடியோ — ஊழியர் இணைப்பு', 'Staff Connect Portal · Messaging, Tasks & Timetables': 'ஊழியர் இணைப்புத் தளம் · செய்திகள், பணிகள் & கால அட்டவணைகள்',
      'Sign in with': 'உடன் உள்நுழையவும்', 'Welcome, ': 'வணக்கம், '
    },

    te: {
      'Welcome': 'స్వాగతం', 'Home': 'హోమ్', 'Back': 'వెనుకకు', 'Login': 'లాగిన్', 'Logout': 'లాగౌట్',
      'Name': 'పేరు', 'Full name': 'పూర్తి పేరు', 'Password': 'పాస్‌వర్డ్', 'User ID': 'యూజర్ ఐడి',
      'My Workspace': 'నా వర్క్‌స్పేస్', 'My Timetable': 'నా టైమ్‌టేబుల్', 'Primary Duties': 'ప్రాథమిక విధులు',
      'Primary duties': 'ప్రాథమిక విధులు', 'Duties': 'విధులు', 'Today\'s Checklist': 'నేటి చెక్‌లిస్ట్',
      'Messages': 'సందేశాలు', 'Message': 'సందేశం', 'Messages & Tasks': 'సందేశాలు & పనులు',
      'Messages & Assign Tasks': 'సందేశాలు & పనుల కేటాయింపు', 'Announcements': 'ప్రకటనలు',
      'Announcements & Office Notices': 'ప్రకటనలు & కార్యాలయ నోటీసులు', 'Notes to Admin': 'నిర్వహణకు గమనికలు',
      'My Profile': 'నా ప్రొఫైల్', 'Profile': 'ప్రొఫైల్', 'Profile (fixed)': 'ప్రొఫైల్ (స్థిరం)', 'Profile summary': 'ప్రొఫైల్ సారాంశం',
      'Info': 'సమాచారం', 'Send': 'పంపండి', 'Send a note to Admin': 'అడ్మిన్‌కు గమనిక పంపండి', 'Send to Admin': 'అడ్మిన్‌కు పంపండి',
      'My recent notes': 'నా ఇటీవలి గమనికలు', 'Notes and issues sent by staff from their portal.': 'సిబ్బంది తమ పోర్టల్ నుండి పంపిన గమనికలు మరియు సమస్యలు.',
      'Refresh': 'రిఫ్రెష్', 'Cancel': 'రద్దు చేయండి', 'Save': 'సేవ్ చేయండి', 'Edit': 'సవరించండి', 'Delete': 'తొలగించండి', 'Add': 'జోడించండి',
      'Clear': 'శుభ్రం', 'Clear Grid': 'గ్రిడ్ శుభ్రం', 'Copy': 'కాపీ', 'Copy from:': 'ఇక్కడ నుండి కాపీ:', 'Close': 'మూసివేయి',
      'Status': 'స్థితి', 'Date': 'తేదీ', 'Priority': 'ప్రాధాన్యత', 'High': 'ఎక్కువ', 'High priority': 'అధిక ప్రాధాన్యత', 'Normal': 'సాధారణం',
      'Important': 'ముఖ్యం', 'Open': 'ఓపెన్', 'In progress': 'పురోగతిలో', 'Done': 'పూర్తయింది', 'Mark done': 'పూర్తయినట్లు గుర్తించండి',
      'Mark duties as completed for today.': 'నేటి విధులు పూర్తయినట్లు గుర్తించండి.', 'Resolved': 'పరిష్కరించబడింది',
      'Assigned': 'కేటాయించబడింది', 'Assigned to me': 'నాకు కేటాయించబడినవి', 'Assigned by me': 'నేను కేటాయించినవి',
      'Assigned via messaging': 'సందేశం ద్వారా కేటాయించినవి', 'Pending': 'పెండింగ్', 'Active': 'యాక్టివ్', 'Inactive': 'ఇన్‌యాక్టివ్',
      'Hidden': 'దాచబడింది', 'Present': 'హాజరు', 'Absent': 'గైరుహాజరు', 'Description': 'వివరణ', 'Details': 'వివరాలు',
      'Due date': 'చివరి తేదీ', 'From': 'నుండి', 'To': 'వరకు', 'Target': 'లక్ష్యం', 'Target profile': 'లక్ష్య ప్రొఫైల్',
      'Action': 'చర్య', 'Actions': 'చర్యలు', 'Role': 'పాత్ర / బాధ్యత', 'Sort order': 'వరుస క్రమం',
      'All': 'అన్నీ', 'All profiles': 'అన్ని ప్రొఫైళ్లు', 'All departments': 'అన్ని విభాగాలు', 'All People': 'అందరు వ్యక్తులు',
      'Staff': 'సిబ్బంది', 'Staff accounts': 'సిబ్బంది ఖాతాలు', 'Manage Staff': 'సిబ్బందిని నిర్వహించండి', 'Staff Notes': 'సిబ్బంది గమనికలు',
      'Staff notes & reports': 'సిబ్బంది గమనికలు & నివేదికలు', 'Create staff account': 'సిబ్బంది ఖాతా సృష్టించండి',
      'Create User ID and Password under one of the five fixed profiles.': 'ఐదు స్థిర ప్రొఫైళ్లలో ఒకదాని క్రింద యూజర్ ఐడి మరియు పాస్‌వర్డ్ సృష్టించండి.',
      'Add staff account': 'సిబ్బంది ఖాతాను జోడించండి', 'Add duty': 'విధిని జోడించండి', 'Add / edit primary duty': 'ప్రాథమిక విధిని జోడించు / సవరించు', 'Duty title': 'విధి శీర్షిక',
      'Reset password': 'పాస్‌వర్డ్ రీసెట్', 'People & Chats': 'వ్యక్తులు & చాట్‌లు', 'Chats': 'చాట్‌లు',
      'Cross-department Messaging': 'విభాగాల మధ్య సందేశాలు', 'Cross-department messaging:': 'విభాగాల మధ్య సందేశాలు:',
      'Every staff member and leader can message any person in any department directly.': 'ప్రతి సిబ్బంది సభ్యుడు మరియు నాయకుడు ఏ విభాగంలోని ఏ వ్యక్తికి అయినా నేరుగా సందేశం పంపవచ్చు.',
      'Dedicated task column inside Messages to assign, track and complete tasks.': 'పనులను కేటాయించడానికి, ట్రాక్ చేయడానికి మరియు పూర్తి చేయడానికి సందేశాల్లో ప్రత్యేక పనుల విభాగం.',
      'Enter message and click Send': 'సందేశం ఇచ్చి పంపండి క్లిక్ చేయండి', 'Messages are delivered live across departments.': 'సందేశాలు విభాగాల మధ్య ప్రత్యక్షంగా అందించబడతాయి.',
      'Choose any person from any department on the left to chat. Use the': 'చాట్ కోసం ఎడమ వైపున ఉన్న ఏ విభాగం నుంచైనా ఒక వ్యక్తిని ఎంచుకోండి. ఉపయోగించండి',
      'Select a person': 'వ్యక్తిని ఎంచుకోండి', 'Select a person to view tasks with them.': 'వారితోని పనులను చూడడానికి వ్యక్తిని ఎంచుకోండి.',
      'Assign Task': 'పని కేటాయించండి', 'Assign task': 'పని కేటాయించండి', 'Assign a task to any person': 'ఏ వ్యక్తికి అయినా పని కేటాయించండి', 'Assign to person': 'వ్యక్తికి కేటాయించండి',
      'Assign Task in Messaging': 'సందేశంలో పని కేటాయింపు', 'Show task card in chat': 'చాట్‌లో పని కార్డును చూపించు', 'My open tasks': 'నా ఓపెన్ పనులు',
      'Open tasks': 'ఓపెన్ పనులు', 'Completed tasks': 'పూర్తయిన పనులు', 'Tasks assigned to me (from Messages)': 'నాకు కేటాయించబడిన పనులు (సందేశాల నుండి)',
      'Tasks given to you by colleagues or leadership inside Messaging.': 'సందేశాలలో సహోద్యోగులు లేదా నాయకత్వం మీకు ఇచ్చిన పనులు.', 'Open Messages': 'సందేశాలు తెరవండి',
      'Notes': 'గమనికలు', 'Note': 'గమనిక', 'Post announcement': 'ప్రకటన ప్రచురించండి', 'Post Notice': 'నోటీసు పెట్టండి',
      'Send a general notice to all profiles or one specific profile.': 'అన్ని ప్రొఫైళ్లకు లేదా ఒక నిర్దిష్ట ప్రొఫైల్‌కు సాధారణ నోటీసును పంపండి.',
      'Notice': 'నోటీసు', 'Office': 'కార్యాలయం', 'Offices': 'కార్యాలయాలు', 'Admin Office': 'అడ్మిన్ కార్యాలయం', 'ACO Office': 'ACO కార్యాలయం', 'Principal Office': 'ప్రధానోపాధ్యాయుల కార్యాలయం',
      'Leadership Offices (Admin · ACO · VP · Principal)': 'నాయకత్వ కార్యాలయాలు (అడ్మిన్ · ACO · VP · ప్రధానోపాధ్యాయులు)',
      'Quick access to office notices and academic coordination.': 'కార్యాలయ నోటీసులు మరియు విద్యా సమన్వయానికి త్వరిత యాక్సెస్.',
      'Open Offices': 'కార్యాలయాలు తెరవండి', 'Post Office Notice': 'కార్యాలయ నోటీసు పోస్ట్', 'Publish Office Notice': 'కార్యాలయ నోటీసు ప్రచురించు',
      'Publish a notice in the name of ACO, VP, Principal or Admin office.': 'ACO, VP, ప్రధానోపాధ్యాయులు లేదా అడ్మిన్ కార్యాలయం పేరుతో నోటీసు ప్రచురించండి.',
      'Manage active notices and office notices.': 'యాక్టివ్ నోటీసులు మరియు కార్యాలయ నోటీసులను నిర్వహించండి.',
      'Office Notices Published': 'ప్రచురించబడిన కార్యాలయ నోటీసులు', 'Recent notices from leadership offices.': 'నాయకత్వ కార్యాలయాల నుండి ఇటీవలి నోటీసులు.',
      'Overview': 'అవలోకనం', 'Active staff': 'యాక్టివ్ సిబ్బంది', 'Active duties': 'యాక్టివ్ విధులు', 'Active assigned classes': 'కేటాయించబడిన క్లాసులు',
      'Across all 5 profiles': 'అన్ని 5 ప్రొఫైళ్లలో', 'Primary duties assigned': 'కేటాయించబడిన ప్రాథమిక విధులు', 'Substitutions today': 'ఈ రోజు సబ్‌స్టిట్యూషన్',
      'Leadership Accounts (Admin / ACO / VP / Principal)': 'నాయకత్వ ఖాతాలు (అడ్మిన్ / ACO / VP / ప్రధానోపాధ్యాయులు)',
      'Create or manage login accounts for leadership offices.': 'నాయకత్వ కార్యాలయాల కోసం లాగిన్ ఖాతాలను సృష్టించండి లేదా నిర్వహించండి.',
      'Reports awaiting review': 'సమీక్ష కోసం ఎదురుచూస్తున్న నివేదికలు', 'Open staff notes': 'ఓపెన్ సిబ్బంది గమనికలు', 'Admin': 'అడ్మిన్',
      'Admin / ACO / VP / Principal': 'అడ్మిన్ / ACO / VP / ప్రధానోపాధ్యాయులు', 'Admin / ACO / VP / Principal Login': 'అడ్మిన్ / ACO / VP / ప్రధానోపాధ్యాయుల లాగిన్',
      'Admin · ACO · VP · Principal': 'అడ్మిన్ · ACO · VP · ప్రధానోపాధ్యాయులు', 'Administration Login': 'అడ్మినిస్ట్రేషన్ లాగిన్', 'Login to Administration': 'నిర్వహణలో లాగిన్ అవ్వండి',
      'Principal': 'ప్రధానోపాధ్యాయులు', 'Primary Timetable': 'ప్రాథమిక టైమ్‌టేబుల్', 'Primary Timetable (Regular)': 'ప్రాథమిక టైమ్‌టేబుల్ (రెగ్యులర్)',
      'Primary (Regular) Weekly Timetable': 'ప్రాథమిక (రెగ్యులర్) వారపు టైమ్‌టేబుల్', 'Primary Timetable Assignment': 'ప్రాథమిక టైమ్‌టేబుల్ కేటాయింపు',
      'Admin-assigned': 'అడ్మిన్ కేటాయించినది', 'No class scheduled': 'క్లాస్ షెడ్యూల్ కాలేదు', 'Free period': 'ఖాళీ పీరియడ్', 'Free period (no class)': 'ఖాళీ పీరియడ్ (క్లాస్ లేదు)',
      'Regular class': 'రెగ్యులర్ క్లాస్', 'Regular Class (Absent Teacher)': 'రెగ్యులర్ క్లాస్ (గైరుహాజరు టీచర్)', 'Cover': 'కవర్',
      'Period / Time': 'పీరియడ్ / సమయం', 'Slot': 'స్లాట్', 'Slot Status': 'స్లాట్ స్థితి', 'Remaining': 'మిగిలినవి', 'Remaining slots (by time)': 'మిగిలిన స్లాట్లు (సమయం ప్రకారం)',
      'No remaining slots in the selected range.': 'ఎంచుకున్న పరిధిలో మిగిలిన స్లాట్లు లేవు.', 'All slots of the day': 'ఆ రోజు అన్ని స్లాట్లు',
      'Show All Slots of the Day': 'ఆ రోజు అన్ని స్లాట్లను చూపు', 'Plan slots': 'స్లాట్లు ప్లాన్ చేయండి', 'Save Primary Timetable': 'ప్రాథమిక టైమ్‌టేబుల్ సేవ్',
      'Save Substitution Assignments': 'సబ్‌స్టిట్యూషన్ కేటాయింపులు సేవ్', 'Substitution': 'సబ్‌స్టిట్యూషన్', 'Daily Substitution': 'రోజువారీ సబ్‌స్టిట్యూషన్',
      'Daily Substitution Summary': 'రోజువారీ సబ్‌స్టిట్యూషన్ సారాంశం', 'Absence & Substitution': 'గైరుహాజరు & సబ్‌స్టిట్యూషన్',
      'Absence & Same-Day Substitution': 'గైరుహాజరు & అదే రోజు సబ్‌స్టిట్యూషన్', 'Substitution Planner — Remaining Slots of the Day': 'సబ్‌స్టిట్యూషన్ ప్లానర్ — ఆ రోజు మిగిలిన స్లాట్లు',
      'Assign Substitute Teacher': 'సబ్‌స్టిట్యూట్ టీచర్‌ను కేటాయించండి', 'Auto-pick Free Teachers': 'ఖాళీ ఉన్న ఉపాధ్యాయులను ఆటో-ఎంపిక', '-- Choose substitute --': '-- సబ్‌స్టిట్యూట్‌ను ఎంచుకోండి --',
      'Mark substitution done': 'సబ్‌స్టిట్యూషన్ పూర్తయినట్లు గుర్తించండి', 'Marked absent today': 'ఈ రోజు గైరుహాజరుగా గుర్తించబడ్డారు',
      'Open Substitution Planner': 'సబ్‌స్టిట్యూషన్ ప్లానర్ తెరవండి', 'Absent teachers and substitution cover for today.': 'ఈ రోజు గైరుహాజరు ఉపాధ్యాయులు మరియు సబ్‌స్టిట్యూషన్ కవర్.',
      'Regular timetable day:': 'రెగ్యులర్ టైమ్‌టేబుల్ రోజు:', 'Reopen': 'మళ్ళీ తెరవు', 'Cancelled': 'రద్దు చేయబడింది', 'Current Assignment': 'ప్రస్తుత కేటాయింపు',
      'Admin can add and modify duties for each fixed profile.': 'ప్రతి స్థిర ప్రొఫైల్ కోసం అడ్మిన్ విధులను జోడించవచ్చు మరియు మార్చవచ్చు.',
      'Open My Timetable': 'నా టైమ్‌టేబుల్ తెరవండి', 'Select': 'ఎంచుకోండి', 'Start': 'ప్రారంభం', 'Showing': 'చూపిస్తున్నది',
      'From Period 1': 'పీరియడ్ 1 నుండి', 'From Period 2': 'పీరియడ్ 2 నుండి', 'From Period 3': 'పీరియడ్ 3 నుండి', 'From Period 4': 'పీరియడ్ 4 నుండి', 'From Period 5': 'పీరియడ్ 5 నుండి', 'From Period 6': 'పీరియడ్ 6 నుండి', 'From Period 7': 'పీరియడ్ 7 నుండి', 'From Period 8': 'పీరియడ్ 8 నుండి',
      'Live': 'లైవ్', 'Loading...': 'లోడ్ అవుతోంది...', 'Select your name': 'మీ పేరును ఎంచుకోండి',
      'Select your name and enter your credentials.': 'మీ పేరును ఎంచుకొని మీ లాగిన్ వివరాలను నమోదు చేయండి.',
      'Select your name and enter your User ID and Password.': 'మీ పేరును ఎంచుకొని మీ యూజర్ ఐడి మరియు పాస్‌వర్డ్ నమోదు చేయండి.',
      'Enter your User ID': 'మీ యూజర్ ఐడిని నమోదు చేయండి', 'Enter your password': 'మీ పాస్‌వర్డ్ నమోదు చేయండి',
      'No staff registered yet (contact admin)': 'ఇంకా సిబ్బంది నమోదు కాలేదు (అడ్మిన్‌ను సంప్రదించండి)',
      'Please select your name.': 'దయచేసి మీ పేరును ఎంచుకోండి.', 'You': 'మీరు',
      'No announcements yet.': 'ఇంకా ప్రకటనలు లేవు.', 'No announcements right now.': 'ప్రస్తుతం ప్రకటనలు లేవు.',
      'No primary duties assigned yet. Please contact admin.': 'ప్రాథమిక విధులు ఇంకా కేటాయించబడలేదు. దయచేసి అడ్మిన్‌ను సంప్రదించండి.',
      'No duties for this profile yet. Add the first duty.': 'ఈ ప్రొఫైల్‌కు ఇంకా విధులు లేవు. మొదటి విధిని జోడించండి.',
      'No active duties to check today.': 'ఈ రోజు తనిఖీ చేయడానికి యాక్టివ్ విధులు లేవు.', 'No tasks assigned to you yet.': 'మీకు ఇంకా పనులు కేటాయించబడలేదు.',
      'No tasks in this list.': 'ఈ జాబితాలో పనులు లేవు.', 'No people available': 'వ్యక్తులు లేరు', 'No people match your search.': 'మీ శోధనకు సరిపోయే వ్యక్తులు లేరు.',
      'No staff accounts found.': 'సిబ్బంది ఖాతాలు కనబడలేదు.', 'No staff notes in this view.': 'ఈ వీక్షణలో సిబ్బంది గమనికలు లేవు.',
      'No active Teaching Staffs found.': 'యాక్టివ్ ఉపాధ్యాయులు కనబడలేదు.', 'No active teachers': 'యాక్టివ్ ఉపాధ్యాయులు లేరు',
      'No data.': 'డేటా లేదు.', 'None assigned': 'ఏదీ కేటాయించబడలేదు', 'No office notices published yet.': 'ఇంకా కార్యాలయ నోటీసులు ప్రచురించబడలేదు.',
      'No office notices posted yet from ACO, VP or Principal.': 'ACO, VP లేదా ప్రధానోపాధ్యాయుల నుండి ఇంకా కార్యాలయ నోటీసులు లేవు.',
      'No substitutions recorded for this date.': 'ఈ తేదీకి సబ్‌స్టిట్యూషన్ నమోదు కాలేదు.',
      'All substitutions recorded for the selected date.': 'ఎంచుకున్న తేదీకి నమోదైన అన్ని సబ్‌స్టిట్యూషన్లు.',
      'Security': 'సెక్యూరిటీ', 'Teaching Staffs': 'ఉపాధ్యాయులు', 'Non-Teaching Staffs': 'నాన్-టీచింగ్ సిబ్బంది', 'Receptionists': 'రిసెప్షనిస్టులు', 'Transport Incharge': 'రవాణా ఇన్‌ఛార్జ్',
      'Security Login': 'సెక్యూరిటీ లాగిన్', 'Teaching Staffs Login': 'ఉపాధ్యాయుల లాగిన్', 'Non-Teaching Staffs Login': 'నాన్-టీచింగ్ సిబ్బంది లాగిన్', 'Receptionists Login': 'రిసెప్షనిస్ట్ లాగిన్', 'Transport Incharge Login': 'రవాణా ఇన్‌ఛార్జ్ లాగిన్',
      'AZPA Studio — Staff Connect': 'AZPA స్టూడియో — స్టాఫ్ కనెక్ట్', 'Staff Connect Portal · Messaging, Tasks & Timetables': 'స్టాఫ్ కనెక్ట్ పోర్టల్ · సందేశాలు, పనులు & టైమ్‌టేబుల్‌లు',
      'Sign in with': 'తో సైన్ ఇన్ చేయండి'
    },

    kn: {
      'Welcome': 'ಸ್ವಾಗತ', 'Home': 'ಮುಖಪುಟ', 'Back': 'ಹಿಂದೆ', 'Login': 'ಲಾಗಿನ್', 'Logout': 'ಲಾಗ್ ಔಟ್',
      'Name': 'ಹೆಸರು', 'Full name': 'ಪೂರ್ಣ ಹೆಸರು', 'Password': 'ಪಾಸ್‌ವರ್ಡ್', 'User ID': 'ಯೂಸರ್ ಐಡಿ',
      'My Workspace': 'ನನ್ನ ಕಾರ್ಯಸ್ಥಳ', 'My Timetable': 'ನನ್ನ ಟೈಮ್ ಟೇಬಲ್', 'Primary Duties': 'ಪ್ರಾಥಮಿಕ ಕರ್ತವ್ಯಗಳು',
      'Primary duties': 'ಪ್ರಾಥಮಿಕ ಕರ್ತವ್ಯಗಳು', 'Duties': 'ಕರ್ತವ್ಯಗಳು', 'Today\'s Checklist': 'ಇಂದಿನ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ',
      'Messages': 'ಸಂದೇಶಗಳು', 'Message': 'ಸಂದೇಶ', 'Messages & Tasks': 'ಸಂದೇಶಗಳು & ಕಾರ್ಯಗಳು',
      'Messages & Assign Tasks': 'ಸಂದೇಶಗಳು & ಕಾರ್ಯಗಳ ಹಂಚಿಕೆ', 'Announcements': 'ಪ್ರಕಟಣೆಗಳು',
      'Announcements & Office Notices': 'ಪ್ರಕಟಣೆಗಳು & ಕಚೇರಿ ನೋಟೀಸ್‌ಗಳು', 'Notes to Admin': 'ಆಡಳಿತಕ್ಕೆ ಟಿಪ್ಪಣಿಗಳು',
      'My Profile': 'ನನ್ನ ಪ್ರೊಫೈಲ್', 'Profile': 'ಪ್ರೊಫೈಲ್', 'Profile (fixed)': 'ಪ್ರೊಫೈಲ್ (ನಿರ್ದಿಷ್ಟ)', 'Profile summary': 'ಪ್ರೊಫೈಲ್ ಸಾರಾಂಶ',
      'Info': 'ಮಾಹಿತಿ', 'Send': 'ಕಳುಹಿಸಿ', 'Send a note to Admin': 'ಅಡ್ಮಿನ್‌ಗೆ ಟಿಪ್ಪಣಿ ಕಳುಹಿಸಿ', 'Send to Admin': 'ಅಡ್ಮಿನ್‌ಗೆ ಕಳುಹಿಸಿ',
      'My recent notes': 'ನನ್ನ ಇತ್ತೀಚಿನ ಟಿಪ್ಪಣಿಗಳು', 'Notes and issues sent by staff from their portal.': 'ಸಿಬ್ಬಂದಿ ತಮ್ಮ ಪೋರ್ಟಲ್‌ನಿಂದ ಕಳುಹಿಸಿದ ಟಿಪ್ಪಣಿಗಳು ಮತ್ತು ಸಮಸ್ಯೆಗಳು.',
      'Refresh': 'ರಿಫ್ರೆಶ್ ಮಾಡಿ', 'Cancel': 'ರದ್ದುಗೊಳಿಸಿ', 'Save': 'ಉಳಿಸಿ', 'Edit': 'ಸಂಪಾದಿಸಿ', 'Delete': 'ಅಳಿಸಿ', 'Add': 'ಸೇರಿಸಿ',
      'Clear': 'ಸ್ಪಷ್ಟಗೊಳಿಸಿ', 'Clear Grid': 'ಗ್ರಿಡ್ ಸ್ಪಷ್ಟಗೊಳಿಸಿ', 'Copy': 'ನಕಲು', 'Copy from:': 'ಇಲ್ಲಿಂದ ನಕಲು:', 'Close': 'ಮುಚ್ಚಿ',
      'Status': 'ಸ್ಥಿತಿ', 'Date': 'ದಿನಾಂಕ', 'Priority': 'ಆದ್ಯತೆ', 'High': 'ಹೆಚ್ಚು', 'High priority': 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆ', 'Normal': 'ಸಾಮಾನ್ಯ',
      'Important': 'ಮುಖ್ಯ', 'Open': 'ಓಪನ್', 'In progress': 'ಪ್ರಗತಿಯಲ್ಲಿ', 'Done': 'ಮುಗಿದಿದೆ', 'Mark done': 'ಮುಗಿದಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      'Mark duties as completed for today.': 'ಇಂದಿನ ಕರ್ತವ್ಯಗಳನ್ನು ಮುಗಿದಿದೆ ಎಂದು ಗುರುತಿಸಿ.', 'Resolved': 'ಪರಿಹರಿಸಲಾಗಿದೆ',
      'Assigned': 'ನಿಯೋಜಿಸಲಾಗಿದೆ', 'Assigned to me': 'ನನಗೆ ನಿಯೋಜಿಸಲಾದವು', 'Assigned by me': 'ನಾನು ನಿಯೋಜಿಸಿದವು',
      'Assigned via messaging': 'ಸಂದೇಶದ ಮೂಲಕ ನಿಯೋಜಿಸಲಾದವು', 'Pending': 'ಬಾಕಿ ಇದೆ', 'Active': 'ಸಕ್ರಿಯ', 'Inactive': 'ನಿಷ್ಕ್ರಿಯ',
      'Hidden': 'ಮರೆಮಾಚಲಾಗಿದೆ', 'Present': 'ಹಾಜರ್', 'Absent': 'ಗೈರುಹಾಜರ್', 'Description': 'ವಿವರಣೆ', 'Details': 'ವಿವರಗಳು',
      'Due date': 'ಕೊನೆಯ ದಿನಾಂಕ', 'From': 'ಇಂದ', 'To': 'ವರೆಗೆ', 'Target': 'ಗುರಿ', 'Target profile': 'ಗುರಿ ಪ್ರೊಫೈಲ್',
      'Action': 'ಕ್ರಿಯೆ', 'Actions': 'ಕ್ರಿಯೆಗಳು', 'Role': 'ಪಾತ್ರ / ಹೊಣೆಗಾರಿಕೆ', 'Sort order': 'ಕ್ರಮ ಸಂಖ್ಯೆ',
      'All': 'ಎಲ್ಲಾ', 'All profiles': 'ಎಲ್ಲಾ ಪ್ರೊಫೈಲ್‌ಗಳು', 'All departments': 'ಎಲ್ಲಾ ಇಲಾಖೆಗಳು', 'All People': 'ಎಲ್ಲಾ ವ್ಯಕ್ತಿಗಳು',
      'Staff': 'ಸಿಬ್ಬಂದಿ', 'Staff accounts': 'ಸಿಬ್ಬಂದಿ ಖಾತೆಗಳು', 'Manage Staff': 'ಸಿಬ್ಬಂದಿಯನ್ನು ನಿರ್ವಹಿಸಿ', 'Staff Notes': 'ಸಿಬ್ಬಂದಿ ಟಿಪ್ಪಣಿಗಳು',
      'Staff notes & reports': 'ಸಿಬ್ಬಂದಿ ಟಿಪ್ಪಣಿಗಳು & ವರದಿಗಳು', 'Create staff account': 'ಸಿಬ್ಬಂದಿ ಖಾತೆ ರಚಿಸಿ',
      'Create User ID and Password under one of the five fixed profiles.': 'ಐದು ನಿರ್ದಿಷ್ಟ ಪ್ರೊಫೈಲ್‌ಗಳಲ್ಲಿ ಒಂದಕ್ಕೆ ಯೂಸರ್ ಐಡಿ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ರಚಿಸಿ.',
      'Add staff account': 'ಸಿಬ್ಬಂದಿ ಖಾತೆ ಸೇರಿಸಿ', 'Add duty': 'ಕರ್ತವ್ಯ ಸೇರಿಸಿ', 'Add / edit primary duty': 'ಪ್ರಾಥಮಿಕ ಕರ್ತವ್ಯ ಸೇರಿಸಿ / ಸಂಪಾದಿಸಿ', 'Duty title': 'ಕರ್ತವ್ಯದ ಶೀರ್ಷಿಕೆ',
      'Reset password': 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ', 'People & Chats': 'ವ್ಯಕ್ತಿಗಳು & ಚಾಟ್‌ಗಳು', 'Chats': 'ಚಾಟ್‌ಗಳು',
      'Cross-department Messaging': 'ಇಲಾಖೆಗಳ ನಡುವೆ ಸಂದೇಶವಹಾರ', 'Cross-department messaging:': 'ಇಲಾಖೆಗಳ ನಡುವೆ ಸಂದೇಶವಹಾರ:',
      'Every staff member and leader can message any person in any department directly.': 'ಪ್ರತಿ ಸಿಬ್ಬಂದಿ ಮತ್ತು ಮುಖ್ಯಸ್ಥರು ಯಾವುದೇ ಇಲಾಖೆಯ ಯಾವುದೇ ವ್ಯಕ್ತಿಗೆ ನೇರವಾಗಿ ಸಂದೇಶ ಕಳುಹಿಸಬಹುದು.',
      'Dedicated task column inside Messages to assign, track and complete tasks.': 'ಕಾರ್ಯಗಳನ್ನು ಹಂಚಲು, ನಿರ್ವಹಿಸಲು ಮತ್ತು ಪೂರ್ಣಗೊಳಿಸಲು ಸಂದೇಶಗಳಲ್ಲಿ ಪ್ರತ್ಯೇಕ ಕಾರ್ಯದ ಸ್ತಂಭವಿದೆ.',
      'Enter message and click Send': 'ಸಂದೇಶ ನಮೂದಿಸಿ ಕಳುಹಿಸಿ ಕ್ಲಿಕ್ ಮಾಡಿ', 'Messages are delivered live across departments.': 'ಸಂದೇಶಗಳನ್ನು ಇಲಾಖೆಗಳ ನಡುವೆ ನೇರವಾಗಿ ತಲುಪಿಸಲಾಗುತ್ತದೆ.',
      'Choose any person from any department on the left to chat. Use the': 'ಚಾಟ್ ಮಾಡಲು ಎಡಕ್ಕಿರುವ ಯಾವುದೇ ಇಲಾಖೆಯ ಒಬ್ಬ ವ್ಯಕ್ತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಬಳಸಿ',
      'Select a person': 'ವ್ಯಕ್ತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'Select a person to view tasks with them.': 'ಅವರೊಂದಿಗಿನ ಕಾರ್ಯಗಳನ್ನು ನೋಡಲು ವ್ಯಕ್ತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      'Assign Task': 'ಕಾರ್ಯ ಹಂಚಿರಿ', 'Assign task': 'ಕಾರ್ಯ ಹಂಚಿರಿ', 'Assign a task to any person': 'ಯಾವುದೇ ವ್ಯಕ್ತಿಗೆ ಕಾರ್ಯ ಹಂಚಿರಿ', 'Assign to person': 'ವ್ಯಕ್ತಿಗೆ ಹಂಚಿರಿ',
      'Assign Task in Messaging': 'ಸಂದೇಶದಲ್ಲಿ ಕಾರ್ಯ ಹಂಚಿಕೆ', 'Show task card in chat': 'ಚಾಟ್‌ನಲ್ಲಿ ಕಾರ್ಯ ಕಾರ್ಡ್ ತೋರಿಸು', 'My open tasks': 'ನನ್ನ ಓಪನ್ ಕಾರ್ಯಗಳು',
      'Open tasks': 'ಓಪನ್ ಕಾರ್ಯಗಳು', 'Completed tasks': 'ಪೂರ್ಣಗೊಂಡ ಕಾರ್ಯಗಳು', 'Tasks assigned to me (from Messages)': 'ನನಗೆ ಹಂಚಿದ ಕಾರ್ಯಗಳು (ಸಂದೇಶಗಳಿಂದ)',
      'Tasks given to you by colleagues or leadership inside Messaging.': 'ಸಂದೇಶದಲ್ಲಿ ಸಹೋದ್ಯೋಗಿಗಳು ಅಥವಾ ಮುಖ್ಯಸ್ಥರು ನಿಮಗೆ ನೀಡಿದ ಕಾರ್ಯಗಳು.', 'Open Messages': 'ಸಂದೇಶಗಳು ತೆರೆಯಿರಿ',
      'Notes': 'ಟಿಪ್ಪಣಿಗಳು', 'Note': 'ಟಿಪ್ಪಣಿ', 'Post announcement': 'ಪ್ರಕಟಣೆ ಪ್ರಕಟಿಸಿ', 'Post Notice': 'ನೋಟೀಸ್ ಪ್ರಕಟಿಸಿ',
      'Send a general notice to all profiles or one specific profile.': 'ಎಲ್ಲಾ ಪ್ರೊಫೈಲ್‌ಗಳಿಗೆ ಅಥವಾ ಒಂದು ನಿರ್ದಿಷ್ಟ ಪ್ರೊಫೈಲ್‌ಗೆ ಸಾಮಾನ್ಯ ನೋಟೀಸ್ ಕಳುಹಿಸಿ.',
      'Notice': 'ನೋಟೀಸ್', 'Office': 'ಕಚೇರಿ', 'Offices': 'ಕಚೇರಿಗಳು', 'Admin Office': 'ಅಡ್ಮಿನ್ ಕಚೇರಿ', 'ACO Office': 'ACO ಕಚೇರಿ', 'Principal Office': 'ಪ್ರಾಚಾರ್ಯರ ಕಚೇರಿ',
      'Leadership Offices (Admin · ACO · VP · Principal)': 'ಮುಖ್ಯಸ್ಥರ ಕಚೇರಿಗಳು (ಅಡ್ಮಿನ್ · ACO · VP · ಪ್ರಾಚಾರ್ಯರು)',
      'Quick access to office notices and academic coordination.': 'ಕಚೇರಿ ನೋಟೀಸ್‌ಗಳು ಮತ್ತು ಶೈಕ್ಷಣಿಕ ಸಮನ್ವಯಕ್ಕೆ ವೇಗದ ಪ್ರವೇಶ.',
      'Open Offices': 'ಕಚೇರಿಗಳು ತೆರೆಯಿರಿ', 'Post Office Notice': 'ಕಚೇರಿ ನೋಟೀಸ್ ಪೋಸ್ಟ್', 'Publish Office Notice': 'ಕಚೇರಿ ನೋಟೀಸ್ ಪ್ರಕಟಿಸಿ',
      'Publish a notice in the name of ACO, VP, Principal or Admin office.': 'ACO, VP, ಪ್ರಾಚಾರ್ಯರು ಅಥವಾ ಅಡ್ಮಿನ್ ಕಚೇರಿಯ ಹೆಸರಿನಲ್ಲಿ ನೋಟೀಸ್ ಪ್ರಕಟಿಸಿ.',
      'Manage active notices and office notices.': 'ಸಕ್ರಿಯ ನೋಟೀಸ್‌ಗಳು ಮತ್ತು ಕಚೇರಿ ನೋಟೀಸ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಿ.',
      'Office Notices Published': 'ಪ್ರಕಟಿತ ಕಚೇರಿ ನೋಟೀಸ್‌ಗಳು', 'Recent notices from leadership offices.': 'ಮುಖ್ಯಸ್ಥರ ಕಚೇರಿಗಳಿಂದ ಇತ್ತೀಚಿನ ನೋಟೀಸ್‌ಗಳು.',
      'Overview': 'ಸಾರಾಂಶ', 'Active staff': 'ಸಕ್ರಿಯ ಸಿಬ್ಬಂದಿ', 'Active duties': 'ಸಕ್ರಿಯ ಕರ್ತವ್ಯಗಳು', 'Active assigned classes': 'ಹಂಚಿದ ತರಗತಿಗಳು',
      'Across all 5 profiles': 'ಎಲ್ಲಾ 5 ಪ್ರೊಫೈಲ್‌ಗಳಲ್ಲಿ', 'Primary duties assigned': 'ಹಂಚಿದ ಪ್ರಾಥಮಿಕ ಕರ್ತವ್ಯಗಳು', 'Substitutions today': 'ಇಂದಿನ ಬದಲಿ ತರಗತಿಗಳು',
      'Leadership Accounts (Admin / ACO / VP / Principal)': 'ಮುಖ್ಯಸ್ಥರ ಖಾತೆಗಳು (ಅಡ್ಮಿನ್ / ACO / VP / ಪ್ರಾಚಾರ್ಯರು)',
      'Create or manage login accounts for leadership offices.': 'ಮುಖ್ಯಸ್ಥರ ಕಚೇರಿಗಳ ಲಾಗಿನ್ ಖಾತೆಗಳನ್ನು ರಚಿಸಿ ಅಥವಾ ನಿರ್ವಹಿಸಿ.',
      'Reports awaiting review': 'ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿರುವ ವರದಿಗಳು', 'Open staff notes': 'ಓಪನ್ ಸಿಬ್ಬಂದಿ ಟಿಪ್ಪಣಿಗಳು', 'Admin': 'ಅಡ್ಮಿನ್',
      'Admin / ACO / VP / Principal': 'ಅಡ್ಮಿನ್ / ACO / VP / ಪ್ರಾಚಾರ್ಯರು', 'Admin / ACO / VP / Principal Login': 'ಅಡ್ಮಿನ್ / ACO / VP / ಪ್ರಾಚಾರ್ಯರ ಲಾಗಿನ್',
      'Admin · ACO · VP · Principal': 'ಅಡ್ಮಿನ್ · ACO · VP · ಪ್ರಾಚಾರ್ಯರು', 'Administration Login': 'ಆಡಳಿತ ಲಾಗಿನ್', 'Login to Administration': 'ಆಡಳಿತಕ್ಕೆ ಲಾಗಿನ್ ಮಾಡಿ',
      'Principal': 'ಪ್ರಾಚಾರ್ಯರು', 'Primary Timetable': 'ಪ್ರಾಥಮಿಕ ಟೈಮ್ ಟೇಬಲ್', 'Primary Timetable (Regular)': 'ಪ್ರಾಥಮಿಕ ಟೈಮ್ ಟೇಬಲ್ (ನಿಯಮಿತ)',
      'Primary (Regular) Weekly Timetable': 'ಪ್ರಾಥಮಿಕ (ನಿಯಮಿತ) ವಾರ್ಷಿಕ ಟೈಮ್ ಟೇಬಲ್', 'Primary Timetable Assignment': 'ಪ್ರಾಥಮಿಕ ಟೈಮ್ ಟೇಬಲ್ ನಿಯೋಜನೆ',
      'Admin-assigned': 'ಅಡ್ಮಿನ್ ಹಂಚಿದದ್ದು', 'No class scheduled': 'ತರಗತಿ ನಿಗದಿಯಾಗಿಲ್ಲ', 'Free period': 'ಖಾಲಿ ಪೀರಿಯಡ್', 'Free period (no class)': 'ಖಾಲಿ ಪೀರಿಯಡ್ (ತರಗತಿ ಇಲ್ಲ)',
      'Regular class': 'ನಿಯಮಿತ ತರಗತಿ', 'Regular Class (Absent Teacher)': 'ನಿಯಮಿತ ತರಗತಿ (ಗೈರುಹಾಜರ್ ಶಿಕ್ಷಕ)', 'Cover': 'ಬದಲಿ',
      'Period / Time': 'ಪೀರಿಯಡ್ / ಸಮಯ', 'Slot': 'ಸ್ಲಾಟ್', 'Slot Status': 'ಸ್ಲಾಟ್ ಸ್ಥಿತಿ', 'Remaining': 'ಉಳಿದವು', 'Remaining slots (by time)': 'ಉಳಿದ ಸ್ಲಾಟ್‌ಗಳು (ಸಮಯಾನುಗುಣವಾಗಿ)',
      'No remaining slots in the selected range.': 'ಆಯ್ಕೆ ಮಾಡಿದ ಮಿತಿಯಲ್ಲಿ ಉಳಿದ ಸ್ಲಾಟ್‌ಗಳಿಲ್ಲ.', 'All slots of the day': 'ಆ ದಿನದ ಎಲ್ಲಾ ಸ್ಲಾಟ್‌ಗಳು',
      'Show All Slots of the Day': 'ಆ ದಿನದ ಎಲ್ಲಾ ಸ್ಲಾಟ್‌ಗಳನ್ನು ತೋರಿಸು', 'Plan slots': 'ಸ್ಲಾಟ್‌ಗಳನ್ನು ಯೋಜಿಸಿ', 'Save Primary Timetable': 'ಪ್ರಾಥಮಿಕ ಟೈಮ್ ಟೇಬಲ್ ಉಳಿಸಿ',
      'Save Substitution Assignments': 'ಬದಲಿ ನಿಯೋಜನೆಗಳನ್ನು ಉಳಿಸಿ', 'Substitution': 'ಬದಲಿ ವ್ಯವಸ್ಥೆ', 'Daily Substitution': 'ದೈನಂದಿನ ಬದಲಿ ವ್ಯವಸ್ಥೆ',
      'Daily Substitution Summary': 'ದೈನಂದಿನ ಬದಲಿ ಸಾರಾಂಶ', 'Absence & Substitution': 'ಗೈರುಹಾಜರಿ & ಬದಲಿ ವ್ಯವಸ್ಥೆ',
      'Absence & Same-Day Substitution': 'ಗೈರುಹಾಜರಿ & ಆ ದಿನದ ಬದಲಿ ವ್ಯವಸ್ಥೆ', 'Substitution Planner — Remaining Slots of the Day': 'ಬದಲಿ ಯೋಜಕ — ಆ ದಿನದ ಉಳಿದ ಸ್ಲಾಟ್‌ಗಳು',
      'Assign Substitute Teacher': 'ಬದಲಿ ಶಿಕ್ಷಕರನ್ನು ನಿಯೋಜಿಸಿ', 'Auto-pick Free Teachers': 'ಖಾಲಿ ಇರುವ ಶಿಕ್ಷಕರನ್ನು ಸ್ವಯಂ-ಆಯ್ಕೆ', '-- Choose substitute --': '-- ಬದಲಿ ಶಿಕ್ಷಕರನ್ನು ಆಯ್ಕೆಮಾಡಿ --',
      'Mark substitution done': 'ಬದಲಿ ಮುಗಿದಿದೆ ಎಂದು ಗುರುತಿಸಿ', 'Marked absent today': 'ಇಂದು ಗೈರುಹಾಜರ್ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ',
      'Open Substitution Planner': 'ಬದಲಿ ಯೋಜಕ ತೆರೆಯಿರಿ', 'Absent teachers and substitution cover for today.': 'ಇಂದಿನ ಗೈರುಹಾಜರ್ ಶಿಕ್ಷಕರು ಮತ್ತು ಬದಲಿ ಒದಗಿಸುವಿಕೆ.',
      'Regular timetable day:': 'ನಿಯಮಿತ ಟೈಮ್ ಟೇಬಲ್ ದಿನ:', 'Reopen': 'ಮತ್ತೆ ತೆರೆಯಿರಿ', 'Cancelled': 'ರದ್ದಾಗಿದೆ', 'Current Assignment': 'ಪ್ರಸ್ತುತ ನಿಯೋಜನೆ',
      'Admin can add and modify duties for each fixed profile.': 'ಪ್ರತಿ ನಿರ್ದಿಷ್ಟ ಪ್ರೊಫೈಲ್‌ಗೆ ಅಡ್ಮಿನ್ ಕರ್ತವ್ಯಗಳನ್ನು ಸೇರಿಸಬಹುದು ಮತ್ತು ಬದಲಾಯಿಸಬಹುದು.',
      'Open My Timetable': 'ನನ್ನ ಟೈಮ್ ಟೇಬಲ್ ತೆರೆಯಿರಿ', 'Select': 'ಆಯ್ಕೆಮಾಡಿ', 'Start': 'ಪ್ರಾರಂಭ', 'Showing': 'ತೋರಿಸುತ್ತಿರುವುದು',
      'From Period 1': 'ಪೀರಿಯಡ್ 1 ರಿಂದ', 'From Period 2': 'ಪೀರಿಯಡ್ 2 ರಿಂದ', 'From Period 3': 'ಪೀರಿಯಡ್ 3 ರಿಂದ', 'From Period 4': 'ಪೀರಿಯಡ್ 4 ರಿಂದ', 'From Period 5': 'ಪೀರಿಯಡ್ 5 ರಿಂದ', 'From Period 6': 'ಪೀರಿಯಡ್ 6 ರಿಂದ', 'From Period 7': 'ಪೀರಿಯಡ್ 7 ರಿಂದ', 'From Period 8': 'ಪೀರಿಯಡ್ 8 ರಿಂದ',
      'Live': 'ಲೈವ್', 'Loading...': 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...', 'Select your name': 'ನಿಮ್ಮ ಹೆಸರನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      'Select your name and enter your credentials.': 'ನಿಮ್ಮ ಹೆಸರು ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಲಾಗಿನ್ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.',
      'Select your name and enter your User ID and Password.': 'ನಿಮ್ಮ ಹೆಸರು ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಯೂಸರ್ ಐಡಿ ಹಾಗೂ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.',
      'Enter your User ID': 'ನಿಮ್ಮ ಯೂಸರ್ ಐಡಿ ನಮೂದಿಸಿ', 'Enter your password': 'ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ',
      'No staff registered yet (contact admin)': 'ಇನ್ನೂ ಸಿಬ್ಬಂದಿ ನೋಂದಾಯಿತರಾಗಿಲ್ಲ (ಅಡ್ಮಿನ್ ಸಂಪರ್ಕಿಸಿ)',
      'Please select your name.': 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ಆಯ್ಕೆಮಾಡಿ.', 'You': 'ನೀವು',
      'No announcements yet.': 'ಇನ್ನೂ ಪ್ರಕಟಣೆಗಳಿಲ್ಲ.', 'No announcements right now.': 'ಪ್ರಸ್ತುತ ಪ್ರಕಟಣೆಗಳಿಲ್ಲ.',
      'No primary duties assigned yet. Please contact admin.': 'ಪ್ರಾಥಮಿಕ ಕರ್ತವ್ಯಗಳು ಇನ್ನೂ ಹಂಚಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಅಡ್ಮಿನ್ ಸಂಪರ್ಕಿಸಿ.',
      'No duties for this profile yet. Add the first duty.': 'ಈ ಪ್ರೊಫೈಲ್‌ಗೆ ಇನ್ನೂ ಕರ್ತವ್ಯಗಳಿಲ್ಲ. ಮೊದಲ ಕರ್ತವ್ಯವನ್ನು ಸೇರಿಸಿ.',
      'No active duties to check today.': 'ಇಂದು ಪರಿಶೀಲಿಸಲು ಸಕ್ರಿಯ ಕರ್ತವ್ಯಗಳಿಲ್ಲ.', 'No tasks assigned to you yet.': 'ನಿಮಗೆ ಇನ್ನೂ ಕಾರ್ಯಗಳು ಹಂಚಾಗಿಲ್ಲ.',
      'No tasks in this list.': 'ಈ ಪಟ್ಟಿಯಲ್ಲಿ ಕಾರ್ಯಗಳಿಲ್ಲ.', 'No people available': 'ವ್ಯಕ್ತಿಗಳಿಲ್ಲ', 'No people match your search.': 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ವ್ಯಕ್ತಿಗಳಿಲ್ಲ.',
      'No staff accounts found.': 'ಸಿಬ್ಬಂದಿ ಖಾತೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.', 'No staff notes in this view.': 'ಈ ದೃಶ್ಯದಲ್ಲಿ ಸಿಬ್ಬಂದಿ ಟಿಪ್ಪಣಿಗಳಿಲ್ಲ.',
      'No active Teaching Staffs found.': 'ಸಕ್ರಿಯ ಶಿಕ್ಷಕರು ಕಂಡುಬಂದಿಲ್ಲ.', 'No active teachers': 'ಸಕ್ರಿಯ ಶಿಕ್ಷಕರಿಲ್ಲ',
      'No data.': 'ಮಾಹಿತಿ ಇಲ್ಲ.', 'None assigned': 'ಯಾವುದೂ ಹಂಚಾಗಿಲ್ಲ', 'No office notices published yet.': 'ಇನ್ನೂ ಕಚೇರಿ ನೋಟೀಸ್‌ಗಳು ಪ್ರಕಟವಾಗಿಲ್ಲ.',
      'No office notices posted yet from ACO, VP or Principal.': 'ACO, VP ಅಥವಾ ಪ್ರಾಚಾರ್ಯರಿಂದ ಇನ್ನೂ ಕಚೇರಿ ನೋಟೀಸ್‌ಗಳಿಲ್ಲ.',
      'No substitutions recorded for this date.': 'ಈ ದಿನಾಂಕಕ್ಕೆ ಬದಲಿ ವ್ಯವಸ್ಥೆ ದಾಖಲಾಗಿಲ್ಲ.',
      'All substitutions recorded for the selected date.': 'ಆಯ್ಕೆ ಮಾಡಿದ ದಿನಾಂಕಕ್ಕೆ ದಾಖಲಾದ ಎಲ್ಲಾ ಬದಲಿ ವ್ಯವಸ್ಥೆಗಳು.',
      'Security': 'ಸೆಕ್ಯೂರಿಟಿ', 'Teaching Staffs': 'ಶಿಕ್ಷಕರು', 'Non-Teaching Staffs': 'ಅಶಿಕ್ಷಣ ಸಿಬ್ಬಂದಿ', 'Receptionists': 'ರಿಸೆಪ್ಷನಿಸ್ಟ್', 'Transport Incharge': 'ಸಾರಿಗೆ ಉಸ್ತುವಾರಿ',
      'Security Login': 'ಸೆಕ್ಯೂರಿಟಿ ಲಾಗಿನ್', 'Teaching Staffs Login': 'ಶಿಕ್ಷಕರ ಲಾಗಿನ್', 'Non-Teaching Staffs Login': 'ಅಶಿಕ್ಷಣ ಸಿಬ್ಬಂದಿ ಲಾಗಿನ್', 'Receptionists Login': 'ರಿಸೆಪ್ಷನಿಸ್ಟ್ ಲಾಗಿನ್', 'Transport Incharge Login': 'ಸಾರಿಗೆ ಉಸ್ತುವಾರಿ ಲಾಗಿನ್',
      'AZPA Studio — Staff Connect': 'AZPA ಸ್ಟುಡಿಯೋ — ಸ್ಟಾಫ್ ಕನೆಕ್ಟ್', 'Staff Connect Portal · Messaging, Tasks & Timetables': 'ಸ್ಟಾಫ್ ಕನೆಕ್ಟ್ ಪೋರ್ಟಲ್ · ಸಂದೇಶಗಳು, ಕಾರ್ಯಗಳು & ಟೈಮ್ ಟೇಬಲ್‌ಗಳು',
      'Sign in with': 'ಇವರೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ'
    },

    ml: {
      'Welcome': 'സ്വാഗതം', 'Home': 'ഹോം', 'Back': 'തിരിച്ച് പോകുക', 'Login': 'ലോഗിൻ', 'Logout': 'ലോഗ് ഔട്ട്',
      'Name': 'പേര്', 'Full name': 'മുഴുവൻ പേര്', 'Password': 'പാസ്‌വേഡ്', 'User ID': 'യൂസർ ഐഡി',
      'My Workspace': 'എന്റെ വർക്ക്‌സ്‌പേസ്', 'My Timetable': 'എന്റെ ടൈംടേബിൾ', 'Primary Duties': 'പ്രാഥമിക കർത്തവ്യങ്ങൾ',
      'Primary duties': 'പ്രാഥമിക കർത്തവ്യങ്ങൾ', 'Duties': 'കർത്തവ്യങ്ങൾ', 'Today\'s Checklist': 'ഇന്നത്തെ ചെക്ക്ലിസ്റ്റ്',
      'Messages': 'സന്ദേശങ്ങൾ', 'Message': 'സന്ദേശം', 'Messages & Tasks': 'സന്ദേശങ്ങളും ടാസ്കുകളും',
      'Messages & Assign Tasks': 'സന്ദേശങ്ങളും ടാസ്ക് നിയോഗവും', 'Announcements': 'അറിയിപ്പുകൾ',
      'Announcements & Office Notices': 'അറിയിപ്പുകളും ഓഫീസ് നോട്ടീസുകളും', 'Notes to Admin': 'അഡ്മിന് കുറിപ്പുകൾ',
      'My Profile': 'എന്റെ പ്രൊഫൈൽ', 'Profile': 'പ്രൊഫൈൽ', 'Profile (fixed)': 'പ്രൊഫൈൽ (നിശ്ചിത)', 'Profile summary': 'പ്രൊഫൈൽ സംഗ്രഹം',
      'Info': 'വിവരം', 'Send': 'അയക്കുക', 'Send a note to Admin': 'അഡ്മിന് കുറിപ്പ് അയയ്ക്കുക', 'Send to Admin': 'അഡ്മിന് അയയ്ക്കുക',
      'My recent notes': 'എന്റെ സമീപകാല കുറിപ്പുകൾ', 'Notes and issues sent by staff from their portal.': 'ജീവനക്കാർ തങ്ങളുടെ പോർട്ടലിൽ നിന്ന് അയച്ച കുറിപ്പുകളും പ്രശ്നങ്ങളും.',
      'Refresh': 'പുതുക്കുക', 'Cancel': 'റദ്ദാക്കുക', 'Save': 'സേവ് ചെയ്യുക', 'Edit': 'എഡിറ്റ് ചെയ്യുക', 'Delete': 'ഇല്ലാതാക്കുക', 'Add': 'ചേർക്കുക',
      'Clear': 'മായ്ക്കുക', 'Clear Grid': 'ഗ്രിഡ് മായ്ക്കുക', 'Copy': 'പകർത്തുക', 'Copy from:': 'ഇവിടെ നിന്ന് പകർത്തുക:', 'Close': 'അടയ്ക്കുക',
      'Status': 'നില', 'Date': 'തീയതി', 'Priority': 'മുൻഗണന', 'High': 'ഉയർന്ന', 'High priority': 'ഉയർന്ന മുൻഗണന', 'Normal': 'സാധാരണ',
      'Important': 'പ്രധാനം', 'Open': 'തുറന്നിരിക്കുന്നു', 'In progress': 'പുരോഗതിയിൽ', 'Done': 'പൂർത്തിയായി', 'Mark done': 'പൂർത്തിയായി എന്ന് അടയാളപ്പെടുത്തുക',
      'Mark duties as completed for today.': 'ഇന്നത്തെ കർത്തവ്യങ്ങൾ പൂർത്തിയായി എന്ന് അടയാളപ്പെടുത്തുക.', 'Resolved': 'പരിഹരിച്ചു',
      'Assigned': 'നൽകി', 'Assigned to me': 'എനിക്ക് നൽകിയവ', 'Assigned by me': 'ഞാൻ നൽകിയവ',
      'Assigned via messaging': 'സന്ദേശം വഴി നൽകിയവ', 'Pending': 'ബാക്കിയുണ്ട്', 'Active': 'സജീവം', 'Inactive': 'നിഷ്ക്രിയം',
      'Hidden': 'മറച്ചിരിക്കുന്നു', 'Present': 'ഹാജർ', 'Absent': 'അന്യം', 'Description': 'വിവരണം', 'Details': 'വിവരങ്ങൾ',
      'Due date': 'അവസാന തീയതി', 'From': 'നിന്ന്', 'To': 'വരെ', 'Target': 'ലക്ഷ്യം', 'Target profile': 'ലക്ഷ്യ പ്രൊഫൈൽ',
      'Action': 'നടപടി', 'Actions': 'നടപടികൾ', 'Role': 'ഭൂമിക / ഉത്തരവാദിത്തം', 'Sort order': 'ക്രമം',
      'All': 'എല്ലാം', 'All profiles': 'എല്ലാ പ്രൊഫൈലുകളും', 'All departments': 'എല്ലാ വിഭാഗങ്ങളും', 'All People': 'എല്ലാ വ്യക്തികളും',
      'Staff': 'ജീവനക്കാർ', 'Staff accounts': 'ജീവനക്കാരുടെ അക്കൗണ്ടുകൾ', 'Manage Staff': 'ജീവനക്കാരെ കൈകാര്യം ചെയ്യുക', 'Staff Notes': 'ജീവനക്കാരുടെ കുറിപ്പുകൾ',
      'Staff notes & reports': 'ജീവനക്കാരുടെ കുറിപ്പുകളും റിപ്പോർട്ടുകളും', 'Create staff account': 'ജീവനക്കാരൻ്റെ അക്കൗണ്ട് സൃഷ്ടിക്കുക',
      'Create User ID and Password under one of the five fixed profiles.': 'അഞ്ച് നിശ്ചിത പ്രൊഫൈലുകളിലൊന്നിന് കീഴിൽ യൂസർ ഐഡിയും പാസ്‌വേഡും സൃഷ്ടിക്കുക.',
      'Add staff account': 'ജീവനക്കാരൻ്റെ അക്കൗണ്ട് ചേർക്കുക', 'Add duty': 'കർത്തവ്യം ചേർക്കുക', 'Add / edit primary duty': 'പ്രാഥമിക കർത്തവ്യം ചേർക്കുക / തിരുത്തുക', 'Duty title': 'കർത്തവ്യത്തിന്റെ ശീർഷകം',
      'Reset password': 'പാസ്‌വേഡ് റീസെറ്റ്', 'People & Chats': 'വ്യക്തികളും ചാറ്റുകളും', 'Chats': 'ചാറ്റുകൾ',
      'Cross-department Messaging': 'വിഭാഗങ്ങൾ തമ്മിലുള്ള സന്ദേശം', 'Cross-department messaging:': 'വിഭാഗങ്ങൾ തമ്മിലുള്ള സന്ദേശം:',
      'Every staff member and leader can message any person in any department directly.': 'ഓരോ ജീവനക്കാരനും നേതാവിനും ഏത് വിഭാഗത്തിലെയും ഏത് വ്യക്തിക്കും നേരിട്ട് സന്ദേശം അയയ്ക്കാം.',
      'Dedicated task column inside Messages to assign, track and complete tasks.': 'ടാസ്കുകൾ നൽകാനും ട്രാക്ക് ചെയ്യാനും പൂർത്തിയാക്കാനും സന്ദേശങ്ങളിൽ പ്രത്യേക കോളം ഉണ്ട്.',
      'Enter message and click Send': 'സന്ദേശം നൽകി അയക്കുക ക്ലിക്ക് ചെയ്യുക', 'Messages are delivered live across departments.': 'സന്ദേശങ്ങൾ വിഭാഗങ്ങൾക്കിടയിൽ തത്സമയം എത്തിക്കുന്നു.',
      'Choose any person from any department on the left to chat. Use the': 'ചാറ്റ് ചെയ്യാൻ ഇടത് വശത്തുള്ള ഏത് വിഭാഗത്തിൽ നിന്നും ഒരു വ്യക്തിയെ തിരഞ്ഞെടുക്കുക. ഉപയോഗിക്കുക',
      'Select a person': 'ഒരു വ്യക്തിയെ തിരഞ്ഞെടുക്കുക', 'Select a person to view tasks with them.': 'അവരുമായുള്ള ടാസ്കുകൾ കാണാൻ ഒരു വ്യക്തിയെ തിരഞ്ഞെടുക്കുക.',
      'Assign Task': 'ടാസ്ക് നൽകുക', 'Assign task': 'ടാസ്ക് നൽകുക', 'Assign a task to any person': 'ഏത് വ്യക്തിക്കും ടാസ്ക് നൽകുക', 'Assign to person': 'വ്യക്തിക്ക് നൽകുക',
      'Assign Task in Messaging': 'സന്ദേശത്തിൽ ടാസ്ക് നൽകൽ', 'Show task card in chat': 'ചാറ്റിൽ ടാസ്ക് കാർഡ് കാണിക്കുക', 'My open tasks': 'എന്റെ തുറന്ന ടാസ്കുകൾ',
      'Open tasks': 'തുറന്ന ടാസ്കുകൾ', 'Completed tasks': 'പൂർത്തിയായ ടാസ്കുകൾ', 'Tasks assigned to me (from Messages)': 'എനിക്ക് നൽകിയ ടാസ്കുകൾ (സന്ദേശങ്ങളിൽ നിന്ന്)',
      'Tasks given to you by colleagues or leadership inside Messaging.': 'സന്ദേശത്തിലൂടെ സഹപ്രവർത്തകർ അല്ലെങ്കിൽ നേതൃത്വം നിങ്ങൾക്ക് നൽകിയ ടാസ്കുകൾ.', 'Open Messages': 'സന്ദേശങ്ങൾ തുറക്കുക',
      'Notes': 'കുറിപ്പുകൾ', 'Note': 'കുറിപ്പ്', 'Post announcement': 'അറിയിപ്പ് പ്രസിദ്ധീകരിക്കുക', 'Post Notice': 'നോട്ടീസ് ഇടുക',
      'Send a general notice to all profiles or one specific profile.': 'എല്ലാ പ്രൊഫൈലുകൾക്കും അല്ലെങ്കിൽ ഒരു പ്രത്യേക പ്രൊഫൈലിനും പൊതു നോട്ടീസ് അയയ്ക്കുക.',
      'Notice': 'നോട്ടീസ്', 'Office': 'ഓഫീസ്', 'Offices': 'ഓഫീസുകൾ', 'Admin Office': 'അഡ്മിൻ ഓഫീസ്', 'ACO Office': 'ACO ഓഫീസ്', 'Principal Office': 'പ്രിൻസിപ്പൽ ഓഫീസ്',
      'Leadership Offices (Admin · ACO · VP · Principal)': 'നേതൃത്വ ഓഫീസുകൾ (അഡ്മിൻ · ACO · VP · പ്രിൻസിപ്പൽ)',
      'Quick access to office notices and academic coordination.': 'ഓഫീസ് നോട്ടീസുകളിലേക്കും അക്കാദമിക് ഏകോപനത്തിലേക്കും വേഗത്തിൽ പ്രവേശിക്കുക.',
      'Open Offices': 'ഓഫീസുകൾ തുറക്കുക', 'Post Office Notice': 'ഓഫീസ് നോട്ടീസ് പോസ്റ്റ് ചെയ്യുക', 'Publish Office Notice': 'ഓഫീസ് നോട്ടീസ് പ്രസിദ്ധീകരിക്കുക',
      'Publish a notice in the name of ACO, VP, Principal or Admin office.': 'ACO, VP, പ്രിൻസിപ്പൽ അല്ലെങ്കിൽ അഡ്മിൻ ഓഫീസിന്റെ പേരിൽ നോട്ടീസ് പ്രസിദ്ധീകരിക്കുക.',
      'Manage active notices and office notices.': 'സജീവമായ നോട്ടീസുകളും ഓഫീസ് നോട്ടീസുകളും നിയന്ത്രിക്കുക.',
      'Office Notices Published': 'പ്രസിദ്ധീകരിച്ച ഓഫീസ് നോട്ടീസുകൾ', 'Recent notices from leadership offices.': 'നേതൃത്വ ഓഫീസുകളിൽ നിന്നുള്ള സമീപകാല നോട്ടീസുകൾ.',
      'Overview': 'അവലോകനം', 'Active staff': 'സജീവ ജീവനക്കാർ', 'Active duties': 'സജീവ കർത്തവ്യങ്ങൾ', 'Active assigned classes': 'നൽകിയ ക്ലാസുകൾ',
      'Across all 5 profiles': 'എല്ലാ 5 പ്രൊഫൈലുകളിലും', 'Primary duties assigned': 'നൽകിയ പ്രാഥമിക കർത്തവ്യങ്ങൾ', 'Substitutions today': 'ഇന്നത്തെ സബ്‌സ്റ്റിറ്റ്യൂഷൻ',
      'Leadership Accounts (Admin / ACO / VP / Principal)': 'നേതൃത്വ അക്കൗണ്ടുകൾ (അഡ്മിൻ / ACO / VP / പ്രിൻസിപ്പൽ)',
      'Create or manage login accounts for leadership offices.': 'നേതൃത്വ ഓഫീസുകൾക്കായി ലോഗിൻ അക്കൗണ്ടുകൾ സൃഷ്ടിക്കുക അല്ലെങ്കിൽ നിയന്ത്രിക്കുക.',
      'Reports awaiting review': 'പരിശോധനയ്ക്കായി കാത്തിരിക്കുന്ന റിപ്പോർട്ടുകൾ', 'Open staff notes': 'തുറന്ന ജീവനക്കാരുടെ കുറിപ്പുകൾ', 'Admin': 'അഡ്മിൻ',
      'Admin / ACO / VP / Principal': 'അഡ്മിൻ / ACO / VP / പ്രിൻസിപ്പൽ', 'Admin / ACO / VP / Principal Login': 'അഡ്മിൻ / ACO / VP / പ്രിൻസിപ്പൽ ലോഗിൻ',
      'Admin · ACO · VP · Principal': 'അഡ്മിൻ · ACO · VP · പ്രിൻസിപ്പൽ', 'Administration Login': 'അഡ്മിനിസ്ട്രേഷൻ ലോഗിൻ', 'Login to Administration': 'ഭരണകൂടത്തിൽ ലോഗിൻ ചെയ്യുക',
      'Principal': 'പ്രിൻസിപ്പൽ', 'Primary Timetable': 'പ്രാഥമിക ടൈംടേബിൾ', 'Primary Timetable (Regular)': 'പ്രാഥമിക ടൈംടേബിൾ (പതിവ്)',
      'Primary (Regular) Weekly Timetable': 'പ്രാഥമിക (പതിവ്) ആഴ്ച്ച ടൈംടേബിൾ', 'Primary Timetable Assignment': 'പ്രാഥമിക ടൈംടേബിൾ നിയോഗം',
      'Admin-assigned': 'അഡ്മിൻ നൽകിയത്', 'No class scheduled': 'ക്ലാസ് ഷെഡ്യൂൾ ചെയ്തിട്ടില്ല', 'Free period': 'ഫ്രീ പീരിയഡ്', 'Free period (no class)': 'ഫ്രീ പീരിയഡ് (ക്ലാസില്ല)',
      'Regular class': 'പതിവ് ക്ലാസ്', 'Regular Class (Absent Teacher)': 'പതിവ് ക്ലാസ് (ഹാജരില്ലാത്ത ടീച്ചർ)', 'Cover': 'കവറേജ്',
      'Period / Time': 'പീരിയഡ് / സമയം', 'Slot': 'സ്ലോട്ട്', 'Slot Status': 'സ്ലോട്ട് നില', 'Remaining': 'ബാക്കിയുള്ളത്', 'Remaining slots (by time)': 'ബാക്കിയുള്ള സ്ലോട്ടുകൾ (സമയം അനുസരിച്ച്)',
      'No remaining slots in the selected range.': 'തിരഞ്ഞെടുത്ത പരിധിയിൽ ബാക്കി സ്ലോട്ടുകളില്ല.', 'All slots of the day': 'ആ ദിവസത്തെ എല്ലാ സ്ലോട്ടുകളും',
      'Show All Slots of the Day': 'ആ ദിവസത്തെ എല്ലാ സ്ലോട്ടുകളും കാണിക്കുക', 'Plan slots': 'സ്ലോട്ടുകൾ പ്ലാൻ ചെയ്യുക', 'Save Primary Timetable': 'പ്രാഥമിക ടൈംടേബിൾ സേവ് ചെയ്യുക',
      'Save Substitution Assignments': 'സബ്‌സ്റ്റിറ്റ്യൂഷൻ നിയോഗങ്ങൾ സേവ് ചെയ്യുക', 'Substitution': 'സബ്‌സ്റ്റിറ്റ്യൂഷൻ', 'Daily Substitution': 'ദൈനിക സബ്‌സ്റ്റിറ്റ്യൂഷൻ',
      'Daily Substitution Summary': 'ദൈനിക സബ്‌സ്റ്റിറ്റ്യൂഷൻ സംഗ്രഹം', 'Absence & Substitution': 'അന്യവും സബ്‌സ്റ്റിറ്റ്യൂഷനും',
      'Absence & Same-Day Substitution': 'അന്യവും അതേ ദിവസത്തെ സബ്‌സ്റ്റിറ്റ്യൂഷനും', 'Substitution Planner — Remaining Slots of the Day': 'സബ്‌സ്റ്റിറ്റ്യൂഷൻ പ്ലാനർ — ആ ദിവസത്തെ ബാക്കി സ്ലോട്ടുകൾ',
      'Assign Substitute Teacher': 'ബദൽ ടീച്ചറെ നിയോഗിക്കുക', 'Auto-pick Free Teachers': 'ഫ്രീ ടീച്ചേഴ്സെ ആട്ടോമാറ്റിക്കായി തിരഞ്ഞെടുക്കുക', '-- Choose substitute --': '-- ബദൽ ടീച്ചറെ തിരഞ്ഞെടുക്കുക --',
      'Mark substitution done': 'സബ്‌സ്റ്റിറ്റ്യൂഷൻ പൂർത്തിയായി എന്ന് അടയാളപ്പെടുത്തുക', 'Marked absent today': 'ഇന്ന് അന്യം എന്ന് അടയാളപ്പെടുത്തിയത്',
      'Open Substitution Planner': 'സബ്‌സ്റ്റിറ്റ്യൂഷൻ പ്ലാനർ തുറക്കുക', 'Absent teachers and substitution cover for today.': 'ഇന്നത്തെ അന്യമായ ടീച്ചേഴ്സും സബ്‌സ്റ്റിറ്റ്യൂഷൻ കവറേജും.',
      'Regular timetable day:': 'പതിവ് ടൈംടേബിൾ ദിവസം:', 'Reopen': 'വീണ്ടും തുറക്കുക', 'Cancelled': 'റദ്ദാക്കി', 'Current Assignment': 'നിലവിലെ നിയോഗം',
      'Admin can add and modify duties for each fixed profile.': 'ഓരോ നിശ്ചിത പ്രൊഫൈലിനും അഡ്മിന് കർത്തവ്യങ്ങൾ ചേർക്കാനും മാറ്റാനും കഴിയും.',
      'Open My Timetable': 'എന്റെ ടൈംടേബിൾ തുറക്കുക', 'Select': 'തിരഞ്ഞെടുക്കുക', 'Start': 'തുടങ്ങുക', 'Showing': 'കാണിക്കുന്നത്',
      'From Period 1': 'പീരിയഡ് 1 മുതൽ', 'From Period 2': 'പീരിയഡ് 2 മുതൽ', 'From Period 3': 'പീരിയഡ് 3 മുതൽ', 'From Period 4': 'പീരിയഡ് 4 മുതൽ', 'From Period 5': 'പീരിയഡ് 5 മുതൽ', 'From Period 6': 'പീരിയഡ് 6 മുതൽ', 'From Period 7': 'പീരിയഡ് 7 മുതൽ', 'From Period 8': 'പീരിയഡ് 8 മുതൽ',
      'Live': 'തത്സമയം', 'Loading...': 'ലോഡ് ചെയ്യുന്നു...', 'Select your name': 'നിങ്ങളുടെ പേര് തിരഞ്ഞെടുക്കുക',
      'Select your name and enter your credentials.': 'നിങ്ങളുടെ പേര് തിരഞ്ഞെടുത്ത് ലോഗിൻ വിവരങ്ങൾ നൽകുക.',
      'Select your name and enter your User ID and Password.': 'നിങ്ങളുടെ പേര് തിരഞ്ഞെടുത്ത് യൂസർ ഐഡിയും പാസ്‌വേഡും നൽകുക.',
      'Enter your User ID': 'നിങ്ങളുടെ യൂസർ ഐഡി നൽകുക', 'Enter your password': 'നിങ്ങളുടെ പാസ്‌വേഡ് നൽകുക',
      'No staff registered yet (contact admin)': 'ജീവനക്കാരെ ഇതുവരെ രജിസ്റ്റർ ചെയ്തിട്ടില്ല (അഡ്മിനെ ബന്ധപ്പെടുക)',
      'Please select your name.': 'ദയവായി നിങ്ങളുടെ പേര് തിരഞ്ഞെടുക്കുക.', 'You': 'നിങ്ങൾ',
      'No announcements yet.': 'ഇതുവരെ അറിയിപ്പുകളില്ല.', 'No announcements right now.': 'നിലവിൽ അറിയിപ്പുകളില്ല.',
      'No primary duties assigned yet. Please contact admin.': 'പ്രാഥമിക കർത്തവ്യങ്ങൾ ഇതുവരെ നൽകിയിട്ടില്ല. ദയവായി അഡ്മിനെ ബന്ധപ്പെടുക.',
      'No duties for this profile yet. Add the first duty.': 'ഈ പ്രൊഫൈലിന് ഇതുവരെ കർത്തവ്യങ്ങളില്ല. ആദ്യത്തെ കർത്തവ്യം ചേർക്കുക.',
      'No active duties to check today.': 'ഇന്ന് പരിശോധിക്കാൻ സജീവ കർത്തവ്യങ്ങളില്ല.', 'No tasks assigned to you yet.': 'നിങ്ങൾക്ക് ഇതുവരെ ടാസ്കുകൾ നൽകിയിട്ടില്ല.',
      'No tasks in this list.': 'ഈ ലിസ്റ്റിൽ ടാസ്കുകളില്ല.', 'No people available': 'വ്യക്തികളില്ല', 'No people match your search.': 'നിങ്ങളുടെ തിരച്ചിലുമായി യോജിക്കുന്ന വ്യക്തികളില്ല.',
      'No staff accounts found.': 'ജീവനക്കാരുടെ അക്കൗണ്ടുകൾ കണ്ടെത്തിയില്ല.', 'No staff notes in this view.': 'ഈ കാഴ്ചയിൽ ജീവനക്കാരുടെ കുറിപ്പുകളില്ല.',
      'No active Teaching Staffs found.': 'സജീവ അധ്യാപകരെ കണ്ടെത്തിയില്ല.', 'No active teachers': 'സജീവ അധ്യാപകരില്ല',
      'No data.': 'വിവരങ്ങളില്ല.', 'None assigned': 'ഒന്നും നൽകിയിട്ടില്ല', 'No office notices published yet.': 'ഇതുവരെ ഓഫീസ് നോട്ടീസുകൾ പ്രസിദ്ധീകരിച്ചിട്ടില്ല.',
      'No office notices posted yet from ACO, VP or Principal.': 'ACO, VP അല്ലെങ്കിൽ പ്രിൻസിപ്പൽ എന്നിവരിൽ നിന്ന് ഇതുവരെ ഓഫീസ് നോട്ടീസുകളില്ല.',
      'No substitutions recorded for this date.': 'ഈ തീയതിക്ക് സബ്‌സ്റ്റിറ്റ്യൂഷൻ രേഖപ്പെടുത്തിയിട്ടില്ല.',
      'All substitutions recorded for the selected date.': 'തിരഞ്ഞെടുത്ത തീയതിയിൽ രേഖപ്പെടുത്തിയ എല്ലാ സബ്‌സ്റ്റിറ്റ്യൂഷനുകളും.',
      'Security': 'സെക്യൂരിറ്റി', 'Teaching Staffs': 'അധ്യാപകർ', 'Non-Teaching Staffs': 'നോൺ-ടീച്ചിംഗ് ജീവനക്കാർ', 'Receptionists': 'റിസെപ്ഷനിസ്റ്റുകൾ', 'Transport Incharge': 'ട്രാൻസ്പോർട്ട് ഇൻചാർജ്',
      'Security Login': 'സെക്യൂരിറ്റി ലോഗിൻ', 'Teaching Staffs Login': 'അധ്യാപകരുടെ ലോഗിൻ', 'Non-Teaching Staffs Login': 'നോൺ-ടീച്ചിംഗ് ലോഗിൻ', 'Receptionists Login': 'റിസെപ്ഷനിസ്റ്റ് ലോഗിൻ', 'Transport Incharge Login': 'ട്രാൻസ്പോർട്ട് ഇൻചാർജ് ലോഗിൻ',
      'AZPA Studio — Staff Connect': 'AZPA സ്റ്റുഡിയോ — സ്റ്റാഫ് കണക്ട്', 'Staff Connect Portal · Messaging, Tasks & Timetables': 'സ്റ്റാഫ് കണക്ട് പോർട്ടൽ · സന്ദേശങ്ങൾ, ടാസ്കുകൾ & ടൈംടേബിളുകൾ',
      'Sign in with': 'സൈൻ ഇൻ ചെയ്യുക:'
    }
  };

  DICT.ta['Cross-department Messaging'] = 'துறைகளுக்கு இடையிலான செய்தி வசதி';

  // Supplemental labels from landing, nav badges and offices
  Object.assign(DICT.ta, {
    'Assign': 'ஒதுக்கு', 'Timetable': 'கால அட்டவணை', 'Tasks': 'பணிகள்', 'VP Office': 'VP அலுவலகம்',
    'Teacher Timetable': 'ஆசிரியர் கால அட்டவணை',
    'Select your profile to sign in. Message any person in any department, assign and track tasks inside messaging, and view admin-assigned timetables and daily substitutions.': 'உள்நுழைய உங்கள் சுயவிவரத்தைத் தேர்ந்தெடுக்கவும். எந்தத் துறையிலும் நபர்களுக்கு செய்தி அனுப்பலாம், பணிகளை ஒதுக்கி கண்காணிக்கலாம், நிர்வாகம் ஒதுக்கிய கால அட்டவணை மற்றும் தினசரி பதிலி வகுப்புகளைப் பார்க்கலாம்.',
    'This section is shared by Admin, ACO, VP and Principal.': 'இந்தப் பகுதி நிர்வாகம், ACO, VP மற்றும் தலைமை ஆசிரியர் ஆகியோரால் பகிரப்படுகிறது.',
    'Quick fill:': 'விரைவு நிரப்பு:', 'ACO': 'ACO', 'VP': 'VP',
    'Sign in with': 'உடன் உள்நுழையவும்',
    'Teachers land directly on their admin-assigned Timetable front page.': 'ஆசிரியர்கள் நேரடியாக நிர்வாகம் ஒதுக்கிய கால அட்டவணை முதல் பக்கத்திற்குச் செல்வார்கள்.',
    'Your name appears here if registered by administration.': 'நிர்வாகம் பதிவு செய்திருந்தால் உங்கள் பெயர் இங்கே தோன்றும்.'
  });
  Object.assign(DICT.te, {
    'Assign': 'కేటాయించు', 'Timetable': 'టైమ్‌టేబుల్', 'Tasks': 'పనులు', 'VP Office': 'VP కార్యాలయం',
    'Teacher Timetable': 'ఉపాధ్యాయుల టైమ్‌టేబుల్',
    'Select your profile to sign in. Message any person in any department, assign and track tasks inside messaging, and view admin-assigned timetables and daily substitutions.': 'సైన్ ఇన్ చేయడానికి మీ ప్రొఫైల్‌ను ఎంచుకోండి. ఏ విభాగంలోని ఏ వ్యక్తికి అయినా సందేశాలు పంపవచ్చు, పనులను కేటాయించి ట్రాక్ చేయవచ్చు, అడ్మిన్ కేటాయించిన టైమ్‌టేబుల్ మరియు రోజువారీ సబ్‌స్టిట్యూషన్‌లను చూడవచ్చు.',
    'This section is shared by Admin, ACO, VP and Principal.': 'ఈ విభాగం అడ్మిన్, ACO, VP మరియు ప్రధానోపాధ్యాయుల ద్వారా పంచుకోబడుతుంది.',
    'Quick fill:': 'త్వరిత నింపు:', 'Sign in with': 'తో సైన్ ఇన్ చేయండి',
    'Teachers land directly on their admin-assigned Timetable front page.': 'ఉపాధ్యాయులు నేరుగా అడ్మిన్ కేటాయించిన టైమ్‌టేబుల్ మొదటి పేజీకి వెళ్తారు.',
    'Your name appears here if registered by administration.': 'అడ్మినిస్ట్రేషన్ నమోదు చేస్తే మీ పేరు ఇక్కడ కనిపిస్తుంది.'
  });
  Object.assign(DICT.kn, {
    'Assign': 'ಹಂಚಿರಿ', 'Timetable': 'ಟೈಮ್ ಟೇಬಲ್', 'Tasks': 'ಕಾರ್ಯಗಳು', 'VP Office': 'VP ಕಚೇರಿ',
    'Teacher Timetable': 'ಶಿಕ್ಷಕರ ಟೈಮ್ ಟೇಬಲ್',
    'Select your profile to sign in. Message any person in any department, assign and track tasks inside messaging, and view admin-assigned timetables and daily substitutions.': 'ಸೈನ್ ಇನ್ ಮಾಡಲು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ. ಯಾವುದೇ ಇಲಾಖೆಯ ಯಾವುದೇ ವ್ಯಕ್ತಿಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿ, ಕಾರ್ಯಗಳನ್ನು ಹಂಚಿ ನಿರ್ವಹಿಸಿ, ಅಡ್ಮಿನ್ ನಿಯೋಜಿಸಿದ ಟೈಮ್ ಟೇಬಲ್ ಮತ್ತು ದೈನಂದಿನ ಬದಲಿ ವ್ಯವಸ್ಥೆಯನ್ನು ನೋಡಿ.',
    'This section is shared by Admin, ACO, VP and Principal.': 'ಈ ವಿಭಾಗವನ್ನು ಅಡ್ಮಿನ್, ACO, VP ಮತ್ತು ಪ್ರಾಚಾರ್ಯರು ಹಂಚಿಕೊಂಡಿದ್ದಾರೆ.',
    'Quick fill:': 'ತ್ವರಿತ ತುಂಬು:', 'Sign in with': 'ಇವರೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    'Teachers land directly on their admin-assigned Timetable front page.': 'ಶಿಕ್ಷಕರು ನೇರವಾಗಿ ಅಡ್ಮಿನ್ ನಿಯೋಜಿಸಿದ ಟೈಮ್ ಟೇಬಲ್ ಮೊದಲ ಪುಟಕ್ಕೆ ಹೋಗುತ್ತಾರೆ.',
    'Your name appears here if registered by administration.': 'ಆಡಳಿತ ನೋಂದಾಯಿಸಿದ್ದರೆ ನಿಮ್ಮ ಹೆಸರು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.'
  });
  Object.assign(DICT.ml, {
    'Assign': 'നൽകുക', 'Timetable': 'ടൈംടേബിൾ', 'Tasks': 'ടാസ്കുകൾ', 'VP Office': 'VP ഓഫീസ്',
    'Teacher Timetable': 'അധ്യാപകരുടെ ടൈംടേബിൾ',
    'Select your profile to sign in. Message any person in any department, assign and track tasks inside messaging, and view admin-assigned timetables and daily substitutions.': 'ലോഗിൻ ചെയ്യാൻ നിങ്ങളുടെ പ്രൊഫൈൽ തിരഞ്ഞെടുക്കുക. ഏത് വിഭാഗത്തിലെയും വ്യക്തിക്ക് സന്ദേശം അയയ്ക്കാം, ടാസ്കുകൾ നൽകി ട്രാക്ക് ചെയ്യാം, അഡ്മിൻ നൽകിയ ടൈംടേബിളും ദൈനിക സബ്‌സ്റ്റിറ്റ്യൂഷനും കാണാം.',
    'This section is shared by Admin, ACO, VP and Principal.': 'ഈ വിഭാഗം അഡ്മിൻ, ACO, VP, പ്രിൻസിപ്പൽ എന്നിവർക്കിടയിൽ പങ്കിട്ടിരിക്കുന്നു.',
    'Quick fill:': 'വേഗം പൂരിപ്പിക്കുക:', 'Sign in with': 'സൈൻ ഇൻ ചെയ്യുക:',
    'Teachers land directly on their admin-assigned Timetable front page.': 'അധ്യാപകർ നേരിട്ട് അഡ്മിൻ നൽകിയ ടൈംടേബിൾ ആദ്യ പേജിലേക്ക് പോകും.',
    'Your name appears here if registered by administration.': 'ഭരണകൂടം രജിസ്റ്റർ ചെയ്താൽ നിങ്ങളുടെ പേര് ഇ here കാണാം.'
  });
  DICT.ml['Your name appears here if registered by administration.'] = 'ഭരണകൂടം രജിസ്റ്റർ ചെയ്താൽ നിങ്ങളുടെ പേര് ഇവിടെ കാണാം.';

  // Common phrase replacements for dynamic strings like "Welcome, Ramesh", "Admin - ...", "Profile: Teaching Staffs. ..."
  const PHRASES = {
    ta: {
      'Welcome,': 'வணக்கம்,', 'Select your name': 'உங்கள் பெயரைத் தேர்ந்தெடுக்கவும்', 'Login': 'உள்நுழைவு',
      'Teaching Staffs': 'ஆசிரியர்கள்', 'Non-Teaching Staffs': 'பாடமல்லாத பணியாளர்கள்', 'Transport Incharge': 'போக்குவரத்துப் பொறுப்பாளர்',
      'Receptionists': 'வரவேற்புப் பணியாளர்கள்', 'Receptionist': 'வரவேற்புப் பணியாளர்', 'Security': 'பாதுகாப்பு',
      'Admin Office': 'நிர்வாக அலுவலகம்', 'Admin': 'நிர்வாகம்', 'Principal': 'தலைமை ஆசிரியர்', 'Vice Principal': 'இணைத் தலைமை ஆசிரியர்',
      'Academic Coordinator': 'கற்கை ஒருங்கிணைப்பாளர்', 'Direct messages': 'நேரடிச் செய்திகள்', 'portal': 'தளம்',
      'Profile': 'சுயவிவரம்', 'Date': 'தேதி', 'Mark duties as completed for today.': 'இன்றைய கடமைகளை முடிந்ததாகக் குறிக்கவும்.',
      'complete': 'முடிந்தது', 'To:': 'க்கு:', 'By:': 'மூலம்:', 'You': 'நீங்கள்', 'My': 'என்'
    },
    te: {
      'Welcome,': 'స్వాగతం,', 'Select your name': 'మీ పేరును ఎంచుకోండి', 'Login': 'లాగిన్',
      'Teaching Staffs': 'ఉపాధ్యాయులు', 'Non-Teaching Staffs': 'నాన్-టీచింగ్ సిబ్బంది', 'Transport Incharge': 'రవాణా ఇన్‌ఛార్జ్',
      'Receptionists': 'రిసెప్షనిస్టులు', 'Receptionist': 'రిసెప్షనిస్ట్', 'Security': 'సెక్యూరిటీ',
      'Admin Office': 'అడ్మిన్ కార్యాలయం', 'Admin': 'అడ్మిన్', 'Principal': 'ప్రధానోపాధ్యాయులు', 'Vice Principal': 'ఉప ప్రధానోపాధ్యాయులు',
      'Academic Coordinator': 'విద్యా సమన్వయకర్త', 'Direct messages': 'ప్రత్యక్ష సందేశాలు', 'portal': 'పోర్టల్',
      'Profile': 'ప్రొఫైల్', 'Date': 'తేదీ', 'Mark duties as completed for today.': 'నేటి విధులు పూర్తయినట్లు గుర్తించండి.',
      'complete': 'పూర్తయింది', 'To:': 'కు:', 'By:': 'చేత:', 'You': 'మీరు'
    },
    kn: {
      'Welcome,': 'ಸ್ವಾಗತ,', 'Select your name': 'ನಿಮ್ಮ ಹೆಸರನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'Login': 'ಲಾಗಿನ್',
      'Teaching Staffs': 'ಶಿಕ್ಷಕರು', 'Non-Teaching Staffs': 'ಅಶಿಕ್ಷಣ ಸಿಬ್ಬಂದಿ', 'Transport Incharge': 'ಸಾರಿಗೆ ಉಸ್ತುವಾರಿ',
      'Receptionists': 'ರಿಸೆಪ್ಷನಿಸ್ಟ್', 'Receptionist': 'ರಿಸೆಪ್ಷನಿಸ್ಟ್', 'Security': 'ಸೆಕ್ಯೂರಿಟಿ',
      'Admin Office': 'ಅಡ್ಮಿನ್ ಕಚೇರಿ', 'Admin': 'ಅಡ್ಮಿನ್', 'Principal': 'ಪ್ರಾಚಾರ್ಯರು', 'Vice Principal': 'ಉಪ ಪ್ರಾಚಾರ್ಯರು',
      'Academic Coordinator': 'ಶೈಕ್ಷಣಿಕ ಸಮನ್ವಯಕಾರಿ', 'Direct messages': 'ನೇರ ಸಂದೇಶಗಳು', 'portal': 'ಪೋರ್ಟಲ್',
      'Profile': 'ಪ್ರೊಫೈಲ್', 'Date': 'ದಿನಾಂಕ', 'Mark duties as completed for today.': 'ಇಂದಿನ ಕರ್ತವ್ಯಗಳನ್ನು ಮುಗಿದಿದೆ ಎಂದು ಗುರುತಿಸಿ.',
      'complete': 'ಮುಗಿದಿದೆ', 'To:': 'ಗೆ:', 'By:': 'ಮೂಲಕ:', 'You': 'ನೀವು'
    },
    ml: {
      'Welcome,': 'സ്വാഗതം,', 'Select your name': 'നിങ്ങളുടെ പേര് തിരഞ്ഞെടുക്കുക', 'Login': 'ലോഗിൻ',
      'Teaching Staffs': 'അധ്യാപകർ', 'Non-Teaching Staffs': 'നോൺ-ടീച്ചിംഗ് ജീവനക്കാർ', 'Transport Incharge': 'ട്രാൻസ്പോർട്ട് ഇൻചാർജ്',
      'Receptionists': 'റിസെപ്ഷനിസ്റ്റുകൾ', 'Receptionist': 'റിസെപ്ഷനിസ്റ്റ്', 'Security': 'സെക്യൂരിറ്റി',
      'Admin Office': 'അഡ്മിൻ ഓഫീസ്', 'Admin': 'അഡ്മിൻ', 'Principal': 'പ്രിൻസിപ്പൽ', 'Vice Principal': 'വൈസ് പ്രിൻസിപ്പൽ',
      'Academic Coordinator': 'അക്കാദമിക് കോർഡിനേറ്റർ', 'Direct messages': 'നേരിട്ടുള്ള സന്ദേശങ്ങൾ', 'portal': 'പോർട്ടൽ',
      'Profile': 'പ്രൊഫൈൽ', 'Date': 'തീയതി', 'Mark duties as completed for today.': 'ഇന്നത്തെ കർത്തവ്യങ്ങൾ പൂർത്തിയായി എന്ന് അടയാളപ്പെടുത്തുക.',
      'complete': 'പൂർത്തിയായി', 'To:': 'ലേക്ക്:', 'By:': 'കൊണ്ട്:', 'You': 'നിങ്ങൾ'
    }
  };

  // Student Portal tab strings (Staff Connect -> Student Connect)
  Object.assign(DICT.ta, {
    'Student Portal': 'மாணவர் தளம்', 'Manage Students': 'மாணவர்களை நிர்வகி', 'Messages to Students': 'மாணவர்களுக்கு செய்திகள்',
    'Publish assignments, notices and messages to students on the Student Connect app.': 'Student Connect பயன்பாட்டில் மாணவர்களுக்கு பணிகள், அறிவித்தல்கள் மற்றும் செய்திகளை வெளியிடுங்கள்.',
    'Open Student Login Page': 'மாணவர் உள்நுழைவு பக்கத்தை திற', 'Assignments': 'பாடப்பணிகள்', 'Assignment': 'பாடப்பணி',
    'Notices': 'அறிவித்தல்கள்', 'Notice': 'அறிவித்தல்', 'Post Assignment': 'பாடப்பணி வெளியிடு', 'Post Notice': 'அறிவித்தல் வெளியிடு',
    'Published Assignments': 'வெளியிடப்பட்ட பாடப்பணிகள்', 'Published Notices': 'வெளியிடப்பட்ட அறிவித்தல்கள்',
    'Send Message to Students': 'மாணவர்களுக்கு செய்தி அனுப்பு', 'Send Message': 'செய்தி அனுப்பு', 'Messages Sent to Students': 'மாணவர்களுக்கு அனுப்பிய செய்திகள்',
    'Subject': 'பாடம்', 'Class': 'வகுப்பு', 'All classes': 'அனைத்து வகுப்புகளும்', 'All students': 'அனைத்து மாணவர்களும்',
    'Target': 'இலக்கு', 'Title': 'தலைப்பு', 'Message': 'செய்தி', 'Send to': 'அனுப்புபவர்', 'One student (direct message)': 'ஒரு மாணவர் (நேரடி செய்தி)',
    'Whole class': 'முழு வகுப்பும்', 'Student': 'மாணவர்', 'Students': 'மாணவர்கள்', 'Student ID': 'மாணவர் அடையாள எண்',
    'Add Student': 'மாணவரைச் சேர்', 'Add Class': 'வகுப்பைச் சேர்', 'Student Accounts': 'மாணவர் கணக்குகள்',
    'Roll No': 'ரோல் எண்', 'Section': 'பிரிவு', 'Class name': 'வகுப்பு பெயர்', 'Full name': 'முழுப் பெயர்', 'Password': 'கடவுச்சொல்',
    'Search name or Student ID...': 'பெயர் அல்லது மாணவர் அடையாள எண்ணைத் தேடு...',
    'Students sign in on the separate Student Connect portal to view these updates. Staff and leadership post only from here on Staff Connect.': 'மாணவர்கள் இந்த புதுப்பிப்புகளைப் பார்க்க தனி Student Connect தளத்தில் உள்நுழைகிறார்கள். ஊழியர்கள் மற்றும் தலைமையினர் இங்கிருந்து மட்டும் பதிவிடுவார்கள்.'
  });
  Object.assign(DICT.te, {
    'Student Portal': 'విద్యార్థి పోర్టల్', 'Manage Students': 'విద్యార్థుల నిర్వహణ', 'Messages to Students': 'విద్యార్థులకు సందేశాలు',
    'Publish assignments, notices and messages to students on the Student Connect app.': 'Student Connect యాప్‌లో విద్యార్థులకు అసైన్‌మెంట్లు, నోటీసులు మరియు సందేశాలను పబ్లిష్ చేయండి.',
    'Open Student Login Page': 'విద్యార్థి లాగిన్ పేజీ తెరవండి', 'Assignments': 'అసైన్‌మెంట్లు', 'Assignment': 'అసైన్‌మెంట్',
    'Notices': 'నోటీసులు', 'Notice': 'నోటీసు', 'Post Assignment': 'అసైన్‌మెంట్ పోస్ట్ చేయండి', 'Post Notice': 'నోటీసు పోస్ట్ చేయండి',
    'Published Assignments': 'ప్రచురిత అసైన్‌మెంట్లు', 'Published Notices': 'ప్రచురిత నోటీసులు',
    'Send Message to Students': 'విద్యార్థులకు సందేశం పంపండి', 'Send Message': 'సందేశం పంపండి', 'Messages Sent to Students': 'విద్యార్థులకు పంపిన సందేశాలు',
    'Subject': 'సబ్జెక్టు', 'Class': 'తరగతి', 'All classes': 'అన్ని తరగతులు', 'All students': 'అన్ని విద్యార్థులు',
    'Target': 'లక్ష్యం', 'Title': 'శీర్షిక', 'Message': 'సందేశం', 'Send to': 'పంపించే వ్యక్తి', 'One student (direct message)': 'ఒక విద్యార్థి (ప్రత్యక్ష సందేశం)',
    'Whole class': 'మొత్తం తరగతి', 'Student': 'విద్యార్థి', 'Students': 'విద్యార్థులు', 'Student ID': 'విద్యార్థి ID',
    'Add Student': 'విద్యార్థిని జోడించండి', 'Add Class': 'తరగతిని జోడించండి', 'Student Accounts': 'విద్యార్థి ఖాతాలు',
    'Roll No': 'రోల్ నెంబర్', 'Section': 'విభాగం', 'Class name': 'తరగతి పేరు', 'Full name': 'పూర్తి పేరు', 'Password': 'పాస్‌వర్డ్',
    'Search name or Student ID...': 'పేరు లేదా విద్యార్థి ID శోధించండి...',
    'Students sign in on the separate Student Connect portal to view these updates. Staff and leadership post only from here on Staff Connect.': 'విద్యార్థులు ఈ అప్‌డేట్లు చూడడానికి ప్రత్యేక Student Connect పోర్టల్‌లో లాగిన్ అవుతారు. సిబ్బంది మరియు నాయకత్వం ఇక్కడ Staff Connect నుండి మాత్రమే పోస్ట్ చేస్తారు.'
  });
  Object.assign(DICT.kn, {
    'Student Portal': 'ವಿದ್ಯಾರ್ಥಿ ಪೋರ್ಟಲ್', 'Manage Students': 'ವಿದ್ಯಾರ್ಥಿಗಳ ನಿರ್ವಹಣೆ', 'Messages to Students': 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಸಂದೇಶಗಳು',
    'Publish assignments, notices and messages to students on the Student Connect app.': 'Student Connect ಅಪ್ಲಿಕೇಶನ್‌ನಲ್ಲಿ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಕಾರ್ಯಗಳು, ಸೂಚನೆಗಳು ಮತ್ತು ಸಂದೇಶಗಳನ್ನು ಪ್ರಕಟಿಸಿ.',
    'Open Student Login Page': 'ವಿದ್ಯಾರ್ಥಿ ಲಾಗಿನ್ ಪುಟ ತೆರೆಯಿರಿ', 'Assignments': 'ಕಾರ್ಯಗಳು', 'Assignment': 'ಕಾರ್ಯ',
    'Notices': 'ಸೂಚನೆಗಳು', 'Notice': 'ಸೂಚನೆ', 'Post Assignment': 'ಕಾರ್ಯ ಪ್ರಕಟಿಸಿ', 'Post Notice': 'ಸೂಚನೆ ಪ್ರಕಟಿಸಿ',
    'Published Assignments': 'ಪ್ರಕಟಿತ ಕಾರ್ಯಗಳು', 'Published Notices': 'ಪ್ರಕಟಿತ ಸೂಚನೆಗಳು',
    'Send Message to Students': 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿ', 'Send Message': 'ಸಂದೇಶ ಕಳುಹಿಸಿ', 'Messages Sent to Students': 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಕಳುಹಿಸಿದ ಸಂದೇಶಗಳು',
    'Subject': 'ವಿಷಯ', 'Class': 'ವರ್ಗ', 'All classes': 'ಎಲ್ಲಾ ವರ್ಗಗಳು', 'All students': 'ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿಗಳು',
    'Target': 'ಗುರಿ', 'Title': 'ಶೀರ್ಷಿಕೆ', 'Message': 'ಸಂದೇಶ', 'Send to': 'ಕಳುಹಿಸುವವರು', 'One student (direct message)': 'ಒಬ್ಬ ವಿದ್ಯಾರ್ಥಿ (ನೇರ ಸಂದೇಶ)',
    'Whole class': 'ಇಡೀ ವರ್ಗ', 'Student': 'ವಿದ್ಯಾರ್ಥಿ', 'Students': 'ವಿದ್ಯಾರ್ಥಿಗಳು', 'Student ID': 'ವಿದ್ಯಾರ್ಥಿ ID',
    'Add Student': 'ವಿದ್ಯಾರ್ಥಿಯನ್ನು ಸೇರಿಸಿ', 'Add Class': 'ವರ್ಗ ಸೇರಿಸಿ', 'Student Accounts': 'ವಿದ್ಯಾರ್ಥಿ ಖಾತೆಗಳು',
    'Roll No': 'ರೋಲ್ ಸಂಖ್ಯೆ', 'Section': 'ವಿಭಾಗ', 'Class name': 'ವರ್ಗದ ಹೆಸರು', 'Full name': 'ಪೂರ್ಣ ಹೆಸರು', 'Password': 'ಗುಪ್ತಪದ',
    'Search name or Student ID...': 'ಹೆಸರು ಅಥವಾ ವಿದ್ಯಾರ್ಥಿ ID ಹುಡುಕಿ...',
    'Students sign in on the separate Student Connect portal to view these updates. Staff and leadership post only from here on Staff Connect.': 'ವಿದ್ಯಾರ್ಥಿಗಳು ಈ ಅಪ್‌ಡೇಟ್‌ಗಳನ್ನು ನೋಡಲು ಪ್ರತ್ಯೇಕ Student Connect ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಲಾಗಿನ್ ಆಗುತ್ತಾರೆ. ಸಿಬ್ಬಂದಿ ಮತ್ತು ನಾಯಕರು ಇಲ್ಲಿಂದ Staff Connect ಮೂಲಕ ಮಾತ್ರ ಪೋಸ್ಟ್ ಮಾಡುತ್ತಾರೆ.'
  });
  Object.assign(DICT.ml, {
    'Student Portal': 'വിദ്യാർത്ഥി പോർട്ടൽ', 'Manage Students': 'വിദ്യാർത്ഥികളുടെ നിര്വ്വഹണം', 'Messages to Students': 'വിദ്യാർത്ഥികൾക്കുള്ള സന്ദേശങ്ങൾ',
    'Publish assignments, notices and messages to students on the Student Connect app.': 'Student Connect ആപ്പിൽ വിദ്യാർത്ഥികൾക്ക് അസൈൻമെന്റുകൾ, നോട്ടീസുകൾ, സന്ദേശങ്ങൾ എന്നിവ പ്രസിദ്ധീകരിക്കുക.',
    'Open Student Login Page': 'വിദ്യാർത്ഥി ലോഗിൻ പേജ് തുറക്കുക', 'Assignments': 'അസൈൻമെന്റുകൾ', 'Assignment': 'അസൈൻമെന്റ്',
    'Notices': 'നോട്ടീസുകൾ', 'Notice': 'നോട്ടീസ്', 'Post Assignment': 'അസൈൻമെന്റ് പോസ്റ്റ് ചെയ്യുക', 'Post Notice': 'നോട്ടീസ് പോസ്റ്റ് ചെയ്യുക',
    'Published Assignments': 'പ്രസിദ്ധീകരിച്ച അസൈൻമെന്റുകൾ', 'Published Notices': 'പ്രസിദ്ധീകരിച്ച നോട്ടീസുകൾ',
    'Send Message to Students': 'വിദ്യാർത്ഥികൾക്ക് സന്ദേശം അയയ്ക്കുക', 'Send Message': 'സന്ദേശം അയയ്ക്കുക', 'Messages Sent to Students': 'വിദ്യാർത്ഥികൾക്ക് അയച്ച സന്ദേശങ്ങൾ',
    'Subject': 'വിഷയം', 'Class': 'ക്ലാസ്', 'All classes': 'എല്ലാ ക്ലാസുകളും', 'All students': 'എല്ലാ വിദ്യാർത്ഥികളും',
    'Target': 'ലക്ഷ്യം', 'Title': 'ശീർഷകം', 'Message': 'സന്ദേശം', 'Send to': 'അയയ്ക്കുന്നത്', 'One student (direct message)': 'ഒരു വിദ്യാർത്ഥി (നേരിട്ടുള്ള സന്ദേശം)',
    'Whole class': 'മുഴുവൻ ക്ലാസും', 'Student': 'വിദ്യാർത്ഥി', 'Students': 'വിദ്യാർത്ഥികൾ', 'Student ID': 'വിദ്യാർത്ഥി ID',
    'Add Student': 'വിദ്യാർത്ഥിയെ ചേർക്കുക', 'Add Class': 'ക്ലാസ് ചേർക്കുക', 'Student Accounts': 'വിദ്യാർത്ഥി അക്കൗണ്ടുകൾ',
    'Roll No': 'റോൾ നമ്പർ', 'Section': 'വിഭാഗം', 'Class name': 'ക്ലാസിന്റെ പേര്', 'Full name': 'പൂർണ്ണ നാമം', 'Password': 'പാസ്‌വേഡ്',
    'Search name or Student ID...': 'പേര് അല്ലെങ്കിൽ വിദ്യാർത്ഥി ID തിരയുക...',
    'Students sign in on the separate Student Connect portal to view these updates. Staff and leadership post only from here on Staff Connect.': 'വിദ്യാർത്ഥികൾ ഈ അപ്‌ഡേറ്റുകൾ കാണാൻ പ്രത്യേക Student Connect പോർട്ടലിൽ ലോഗിൻ ചെയ്യുന്നു. ജീവനക്കാർക്കും നേതൃത്വത്തിനും ഇവിടെ Staff Connect വഴി മാത്രമേ പോസ്റ്റ് ചെയ്യാൻ കഴിയൂ.'
  });
  ['ta', 'te', 'kn', 'ml'].forEach(l => {
    PHRASES[l]['Student Portal'] = DICT[l]['Student Portal'];
  });
  Object.assign(DICT.ta, {
    'Attach assignment files (optional)': 'பணி கோப்புகளை இணைக்கவும் (விருப்பம்)',
    'Upload worksheets, PDFs or images — up to 5 files, 10 MB each (20 MB total).': 'வெற்று தாள்கள், PDF அல்லது படங்களைப் பதிவேற்றவும் — அதிகபட்சம் 5 கோப்புகள், ஒவ்வொன்றும் 10 MB (மொத்தம் 20 MB).',
    'File(s) selected': 'கோப்பு(கள்) தேர்ந்தெடுக்கப்பட்டன'
  });
  Object.assign(DICT.te, {
    'Attach assignment files (optional)': 'అసైన్‌మెంట్ ఫైళ్లను జతచేయండి (ఐచ్ఛికం)',
    'Upload worksheets, PDFs or images — up to 5 files, 10 MB each (20 MB total).': 'వర్క్‌షీట్లు, PDF లేదా చిత్రాలను అప్‌లోడ్ చేయండి — గరిష్టంగా 5 ఫైళ్లు, ఒక్కోటి 10 MB (మొత్తం 20 MB).'
  });
  Object.assign(DICT.kn, {
    'Attach assignment files (optional)': 'ಕಾರ್ಯದ ಫೈಲ್‌ಗಳನ್ನು ಲಗತ್ತಿಸಿ (ಐಚ್ಛಿಕ)',
    'Upload worksheets, PDFs or images — up to 5 files, 10 MB each (20 MB total).': 'ವರ್ಕ್‌ಶೀಟ್‌ಗಳು, PDF ಅಥವಾ ಚಿತ್ರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ಗರಿಷ್ಠ 5 ಫೈಲ್‌ಗಳು, ಪ್ರತಿಯೊಂದೂ 10 MB (ಒಟ್ಟು 20 MB).'
  });
  Object.assign(DICT.ml, {
    'Attach assignment files (optional)': 'അസൈൻമെന്റ് ഫയലുകൾ അറ്റാച്ച് ചെയ്യുക (ഓപ്ഷണൽ)',
    'Upload worksheets, PDFs or images — up to 5 files, 10 MB each (20 MB total).': 'വൊർക്ക്ഷീറ്റുകൾ, PDF-കൾ അല്ലെങ്കിൽ ചിത്രങ്ങൾ അപ്‌ലോഡ് ചെയ്യുക — പരമാവധി 5 ഫയലുകൾ, ഓരോന്നും 10 MB (ആകെ 20 MB).'
  });

  const sortedPhraseKeys = {};
  ['ta','te','kn','ml'].forEach(l => {
    sortedPhraseKeys[l] = Object.keys(PHRASES[l]).filter(k => k.length >= 4).sort((a, b) => b.length - a.length);
  });

  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function translateCore(core, lang) {
    const d = DICT[lang];
    if (!d) return core;
    if (Object.prototype.hasOwnProperty.call(d, core)) return d[core];
    const openLogin = core.match(/^Open (.+) login →$/);
    if (openLogin) {
      const inner = Object.prototype.hasOwnProperty.call(d, openLogin[1]) ? d[openLogin[1]] : openLogin[1];
      return lang === 'ta' ? inner + ' உள்நுழைவு திற →' : lang === 'te' ? inner + ' లాగిన్ తెరవండి →' : lang === 'kn' ? inner + ' ಲಾಗಿನ್ ತೆರೆಯಿರಿ →' : inner + ' ലോഗിൻ തുറക്കുക →';
    }
    let out = core;
    const keys = sortedPhraseKeys[lang];
    for (const k of keys) {
      if (out.indexOf(k) === -1) continue;
      // Only replace at non-letter boundaries so "Reopen" doesn't become "Re"+translated("Open")
      const re = new RegExp('(^|[^A-Za-z])(' + escapeRegExp(k) + ')(?![A-Za-z])', 'g');
      out = out.replace(re, (m, pre) => pre + PHRASES[lang][k]);
    }
    return out;
  }

  function translateText(str, lang) {
    if (!str || lang === 'en') return str;
    const m = String(str).match(/^(\s*)([\s\S]*?)(\s*)$/);
    const lead = m[1], core = m[2], tail = m[3];
    if (!core) return str;
    return lead + translateCore(core, lang) + tail;
  }

  let currentLang = 'en';
  const textState = new WeakMap();
  const attrState = new WeakMap();

  function shouldSkipElement(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'PRE' || tag === 'NOSCRIPT') return true;
    if (el.id === 'langSelect') return true;
    if (el.classList && (el.classList.contains('i18n-skip') || el.classList.contains('no-i18n'))) return true;
    return false;
  }

  function isUserBubbleBody(el) {
    if (!el || !el.closest) return false;
    const b = el.closest('.bubble');
    if (!b) return false;
    // Allow translating meta ("You · 10:00") and task status badges inside bubble-task
    if (el.closest('.bubble-meta') || el.closest('.bubble-task')) return false;
    return true;
  }

  function walkText(root, lang) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parent = node.parentElement;
      if (!parent) continue;
      let skip = false;
      let p = parent;
      while (p && p !== root.parentElement) {
        if (shouldSkipElement(p)) { skip = true; break; }
        p = p.parentElement;
      }
      if (skip || isUserBubbleBody(parent)) continue;
      let st = textState.get(node);
      if (!st || node.nodeValue !== st.applied) {
        st = { orig: node.nodeValue, applied: node.nodeValue };
        textState.set(node, st);
      }
      const next = lang === 'en' ? st.orig : translateText(st.orig, lang);
      if (node.nodeValue !== next) {
        node.nodeValue = next;
        st.applied = next;
      }
    }
  }

  function walkAttrs(root, lang) {
    const els = root.querySelectorAll('[placeholder], [title]');
    els.forEach(el => {
      if (shouldSkipElement(el) || el.id === 'langSelect') return;
      let st = attrState.get(el);
      if (!st) { st = {}; attrState.set(el, st); }
      for (const attr of ['placeholder', 'title']) {
        if (!el.hasAttribute(attr)) continue;
        const val = el.getAttribute(attr);
        if (!st[attr] || val !== st[attr].applied) st[attr] = { orig: val, applied: val };
        const next = lang === 'en' ? st[attr].orig : translateText(st[attr].orig, lang);
        if (val !== next) { el.setAttribute(attr, next); st[attr].applied = next; }
      }
    });
  }

  let applying = false;
  let observer = null;
  let debounceTimer = null;

  function applyLanguage() {
    applying = true;
    if (observer) observer.disconnect();
    try {
      walkText(document.body, currentLang);
      walkAttrs(document.body, currentLang);
    } finally {
      applying = false;
      if (observer) observe();
    }
  }

  function scheduleApply() {
    if (applying || currentLang === 'en') return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => { if (!applying && currentLang !== 'en') applyLanguage(); }, 120);
  }

  function observe() {
    if (!observer) return;
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title'] });
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = 'body { font-family: "Segoe UI", "Nirmala UI", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Kannada", "Noto Sans Malayalam", sans-serif; }\n.lang-select { font-size: 12px !important; font-weight: 600 !important; }\n.lang-select option { font-family: "Nirmala UI", "Segoe UI", sans-serif; }';
    document.head.appendChild(style);
  }

  function mountSelector() {
    const actions = document.querySelector('.top-actions') || document.body;
    if (!document.getElementById('langSelect')) {
      const sel = document.createElement('select');
      sel.id = 'langSelect';
      sel.className = 'btn small lang-select';
      sel.title = 'Language / மொழி / భాష / ಭಾಷೆ / ഭാഷ';
      sel.setAttribute('aria-label', 'Select Language');
      LANGS.forEach(l => {
        const o = document.createElement('option');
        o.value = l.code;
        o.textContent = l.code === 'en' ? 'Language: English' : l.label + ' (' + l.name + ')';
        sel.appendChild(o);
      });
      sel.value = currentLang;
      sel.addEventListener('change', () => setLanguage(sel.value));
      actions.insertBefore(sel, actions.firstChild);
    }
  }

  function setLanguage(lang) {
    if (!LANGS.some(l => l.code === lang)) lang = 'en';
    currentLang = lang;
    try { localStorage.setItem('azpa_ui_lang', lang); } catch (e) {}
    document.documentElement.setAttribute('lang', lang);
    const sel = document.getElementById('langSelect');
    if (sel && sel.value !== lang) sel.value = lang;
    applyLanguage();
  }

  window.AZPA_I18N = { LANGS, DICT, setLanguage, translateText, getLanguage: () => currentLang };
  window.setPortalLanguage = setLanguage;

  function boot() {
    let saved = 'en';
    try { saved = localStorage.getItem('azpa_ui_lang') || 'en'; } catch (e) {}
    currentLang = LANGS.some(l => l.code === saved) ? saved : 'en';
    injectStyles();
    mountSelector();
    observer = new MutationObserver(() => {
      if (!applying && currentLang !== 'en') scheduleApply();
    });
    observe();
    if (currentLang !== 'en') applyLanguage();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
