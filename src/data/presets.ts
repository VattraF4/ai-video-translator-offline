import { DubbingSegment, PresetVideo, VoicePersona } from '../types';

export const AVAILABLE_VOICES: VoicePersona[] = [
  {
    id: 'kore',
    name: 'Kore (Warm Female)',
    gender: 'female',
    voiceName: 'Kore',
    description: 'Warm, empathetic, natural, ideal for vlogs, tutorials, and storytelling.',
    toneCapabilities: ['empathetic', 'friendly', 'calm', 'cheerful']
  },
  {
    id: 'zephyr',
    name: 'Zephyr (Smooth Female)',
    gender: 'female',
    voiceName: 'Zephyr',
    description: 'Clear, articulate, polished, perfect for documentary, news, and corporate videos.',
    toneCapabilities: ['authoritative', 'clear', 'professional', 'neutral']
  },
  {
    id: 'puck',
    name: 'Puck (Energetic Male)',
    gender: 'male',
    voiceName: 'Puck',
    description: 'Dynamic, passionate, high-energy, ideal for tech reviews, sports, and promos.',
    toneCapabilities: ['cheerful', 'urgent', 'enthusiastic', 'friendly']
  },
  {
    id: 'charon',
    name: 'Charon (Deep Male)',
    gender: 'male',
    voiceName: 'Charon',
    description: 'Resonant, authoritative, grave, excellent for cinema trailers, news, and drama.',
    toneCapabilities: ['dramatic', 'authoritative', 'calm', 'serious']
  },
  {
    id: 'fenrir',
    name: 'Fenrir (Bold Male)',
    gender: 'male',
    voiceName: 'Fenrir',
    description: 'Strong, confident, engaging, great for educational content and speeches.',
    toneCapabilities: ['confident', 'clear', 'authoritative', 'urgent']
  }
];

export const PRESET_VIDEOS: PresetVideo[] = [
  {
    id: 'chinese-tech-launch',
    title: 'Chinese Tech Launch: Next-Gen Smart AI Glasses',
    description: 'An enthusiastic Chinese technology presenter launching futuristic smart glasses with real-time translation capabilities.',
    category: 'Technology & Innovation',
    sourceLanguage: 'Chinese (Mandarin)',
    targetLanguage: 'Khmer (ភាសាខ្មែរ)',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: 15,
    thumbnail: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
    sampleSegments: [
      {
        id: 'seg-1',
        startTime: 0,
        endTime: 3.5,
        speakerId: 'spk-1',
        speakerName: 'Presenter (Chen)',
        originalText: '大家好！今天非常兴奋能向大家展示我们最新的智能 AI 眼镜。',
        translatedText: 'សួស្តីអ្នកទាំងអស់គ្នា! ថ្ងៃនេះខ្ញុំពិតជារំភើបចិត្តយ៉ាងខ្លាំង ដែលបានបង្ហាញជូនអ្នកទាំងអស់គ្នានូវវ៉ែនតា AI ឆ្លាតវៃចុងក្រោយបង្អស់របស់យើង។',
        detectedTone: 'Highly Enthusiastic & Welcoming',
        emotionTag: 'cheerful',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-2',
        startTime: 3.8,
        endTime: 7.2,
        speakerId: 'spk-1',
        speakerName: 'Presenter (Chen)',
        originalText: '它不仅能够实时同声传译，还能在您眼前无缝显示增强现实导航。',
        translatedText: 'វាមិនត្រឹមតែអាចបកប្រែផ្ទាល់ក្នុងពេលដំណាលគ្នាប៉ុណ្ណោះទេ ប៉ុន្តែថែមទាំងបង្ហាញការរុករកពិភពពិតនៅលើភ្នែករបស់អ្នកយ៉ាងរលូនផងដែរ។',
        detectedTone: 'Energetic & Technical',
        emotionTag: 'friendly',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-3',
        startTime: 7.5,
        endTime: 11.0,
        speakerId: 'spk-1',
        speakerName: 'Presenter (Chen)',
        originalText: '轻盈的超薄设计，让您整天佩戴依然感觉无比舒适。',
        translatedText: 'ជាមួយនឹងរចនាប័ទ្មស្តើងស្រាល ធ្វើឱ្យអ្នកពាក់វាបានពេញមួយថ្ងៃដោយមានអារម្មណ៍ស្រួលបំផុត។',
        detectedTone: 'Smooth & Persuasive',
        emotionTag: 'calm',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-4',
        startTime: 11.2,
        endTime: 14.8,
        speakerId: 'spk-1',
        speakerName: 'Presenter (Chen)',
        originalText: '让我们一起开启全新的无障碍沟通时代！',
        translatedText: 'តោះចាប់ផ្តើមយុគសម័យថ្មីនៃការទំនាក់ទំនងដោយគ្មានព្រំដែនទាំងអស់គ្នា!',
        detectedTone: 'Dramatic & Inspiring Finale',
        emotionTag: 'dramatic',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      }
    ]
  },
  {
    id: 'chinese-culinary-masterclass',
    title: 'Chinese Masterchef: Authentic Steamed Dumplings',
    description: 'A warm Chinese culinary master teaching traditional dumpling filling and folding techniques step by step.',
    category: 'Culinary & Lifestyle',
    sourceLanguage: 'Chinese (Mandarin)',
    targetLanguage: 'Khmer (ភាសាខ្មែរ)',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    duration: 15,
    thumbnail: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=600&q=80',
    sampleSegments: [
      {
        id: 'seg-c1',
        startTime: 0,
        endTime: 3.2,
        speakerId: 'spk-chef',
        speakerName: 'Master Chef Lin',
        originalText: '做正宗的中国水饺，馅料的调制至关重要。',
        translatedText: 'ដើម្បីធ្វើនំដាវចិនពិតប្រាកដ ការផ្សំស្នូលនំគឺជារឿងសំខាន់បំផុត។',
        detectedTone: 'Warm, Instructing',
        emotionTag: 'friendly',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-c2',
        startTime: 3.5,
        endTime: 7.0,
        speakerId: 'spk-chef',
        speakerName: 'Master Chef Lin',
        originalText: '先加入新鲜的猪肉末，顺着一个方向搅拌直到上劲。',
        translatedText: 'ដំបូងត្រូវបន្ថែមសាច់ជ្រូកចិញ្ច្រាំស្រស់ៗ ហើយកូរក្នុងទិសដៅតែមួយរហូតដល់ឡើងស្អិត។',
        detectedTone: 'Calm & Methodical',
        emotionTag: 'calm',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-c3',
        startTime: 7.3,
        endTime: 11.0,
        speakerId: 'spk-chef',
        speakerName: 'Master Chef Lin',
        originalText: '然后加入少许生抽、姜末和香油，锁住肉汁的鲜美。',
        translatedText: 'បន្ទាប់មកបន្ថែមស៊ីអ៊ីវខាប់បន្តិច ខ្ទឹមសចិញ្ច្រាំ និងប្រេងល្ង ដើម្បីរក្សារសជាតិឆ្ងាញ់នៃសាច់។',
        detectedTone: 'Appetizing & Precise',
        emotionTag: 'cheerful',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-c4',
        startTime: 11.2,
        endTime: 14.5,
        speakerId: 'spk-chef',
        speakerName: 'Master Chef Lin',
        originalText: '看，这样包出来的水饺皮薄馅大，鲜美多汁！',
        translatedText: 'មើលចុះ! ខ្ចប់បែបនេះធ្វើឱ្យនំមានសម្បកស្តើង ស្នូលច្រើន និងមានរសជាតិឆ្ងាញ់ពិសា!',
        detectedTone: 'Proud & Delightful',
        emotionTag: 'cheerful',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      }
    ]
  },
  {
    id: 'chinese-nature-documentary',
    title: 'Chinese Travel Vlog: Ancient Town Exploration',
    description: 'A peaceful, artistic travel vlog exploring historic architecture and serene landscapes.',
    category: 'Travel & Documentary',
    sourceLanguage: 'Chinese (Mandarin)',
    targetLanguage: 'Khmer (ភាសាខ្មែរ)',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    duration: 15,
    thumbnail: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=600&q=80',
    sampleSegments: [
      {
        id: 'seg-v1',
        startTime: 0,
        endTime: 3.5,
        speakerId: 'spk-vlogger',
        speakerName: 'Host Mei',
        originalText: '穿过清晨的古镇青石板路，空气中弥漫着清香。',
        translatedText: 'ដើរកាត់ផ្លូវថ្មនៃទីក្រុងបុរាណនៅពេលព្រឹកព្រលឹម ខ្យល់អាកាសពោរពេញដោយក្លិនក្រអូបស្រស់ស្រាយ។',
        detectedTone: 'Poetic & Soothing',
        emotionTag: 'calm',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-v2',
        startTime: 3.8,
        endTime: 7.2,
        speakerId: 'spk-vlogger',
        speakerName: 'Host Mei',
        originalText: '这里的每一座老建筑，都在诉说着数百年的传奇故事。',
        translatedText: 'អគារចាស់ៗទាំងអស់នៅទីនេះ សុទ្ធតែប្រាប់ពីរឿងរ៉ាវរឿងព្រេងកាលពីប្រាំរយឆ្នាំមុន។',
        detectedTone: 'Reverent & Storytelling',
        emotionTag: 'authoritative',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-v3',
        startTime: 7.5,
        endTime: 11.0,
        speakerId: 'spk-vlogger',
        speakerName: 'Host Mei',
        originalText: '停下脚步，品一杯龙井茶，感受岁月的静好。',
        translatedText: 'ឈប់សម្រាក ប៉ោយតែឡុងជីងមួយពែង និងទទួលអារម្មណ៍រីករាយនៃពេលវេលាដ៏សែនស្ងប់ស្ងាត់។',
        detectedTone: 'Peaceful & Inviting',
        emotionTag: 'calm',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      },
      {
        id: 'seg-v4',
        startTime: 11.2,
        endTime: 14.5,
        speakerId: 'spk-vlogger',
        speakerName: 'Host Mei',
        originalText: '欢迎关注我，带你探索更多如画般的美景！',
        translatedText: 'សូមចុច Follow ខ្ញុំ ដើម្បីរួមដំណើរស្វែងយល់ពីទេសភាពដ៏ស្រស់ស្អាតដូចគំនូរជាច្រើនទៀត!',
        detectedTone: 'Warm & Encouraging',
        emotionTag: 'cheerful',
        audioStatus: 'idle',
        speechRate: 1.0,
        pitch: 0
      }
    ]
  }
];
