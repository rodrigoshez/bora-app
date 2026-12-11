/**
 * Cómo se pronuncia cada palabra, escrito para que lo lea alguien que habla español de México.
 * Acento: paulista/neutro. Las claves son los ids de los ítems.
 *
 * Convenciones (las ve el usuario en "¿Cómo leo esto?"):
 *   MAYÚSCULAS  sílaba fuerte
 *   ã õ ẽ ĩ ũ   vocal nasal: dila dejando salir aire por la nariz
 *   sh          como "shhh" (pedir silencio)
 *   zh          "sh" con voz, como la "ll" argentina (yo → "zho")
 *   z           una "s" que zumba
 *   j           "j" suave de México (la R fuerte del portugués)
 *   ñ, ch       como en español
 *   {a|b}       forma masculina | femenina (se resuelve con tu perfil)
 */
export const pronunciation: Record<string, string> = {
  // Unidad 1
  oi: 'ÓI',
  'tudo-bem': 'TU-du bẽi',
  'bom-dia': 'bõ DYI-a',
  'boa-tarde': 'BÔ-a TAR-dyi',
  'boa-noite': 'BÔ-a NÔI-chi',
  'e-ai': 'i a-Í',
  'me-chamo': 'éu mi SHÃ-mu',
  'meu-nome': 'méu NÔ-mi é',
  'como-chama': 'KÔ-mu vo-SÊ si SHÃ-ma',
  prazer: 'MŨIN-tu pra-ZÊR',
  igualmente: 'i-guau-MẼN-chi',
  'e-voce': 'i vo-SÊ',
  'de-onde': 'dyi ÕN-dyi vo-SÊ É',
  'sou-do-mexico': 'sôu du MÉ-shi-ku',
  mexicano: 'sôu me-shi-KÃ-{nu|na}',
  'moro-em': 'MÓ-ru ẽi',
  'cidade-mexico': 'na si-DA-dyi du MÉ-shi-ku',
  legal: 'ki le-GÁU',
  obrigado: 'o-bri-GA-{du|da}',
  'de-nada': 'dyi NA-da',
  'por-favor': 'pur fa-VÔR',
  tchau: 'CHÁU',
  'ate-logo': 'a-TÉ LÓ-gu',
  'ate-amanha': 'a-TÉ a-ma-ÑÃ',

  // Unidad 2
  'o-que-faz': 'u ki vo-SÊ FÁIS',
  programador: 'sôu pro-gra-ma-{DÔR|DÔ-ra}',
  desenvolvedor: 'de-zẽn-vou-ve-{DÔR|DÔ-ra}',
  engenheiro: 'ẽn-zhe-ÑÊI-{ru|ra}',
  professor: 'pro-fe-{SÔR|SÔ-ra}',
  estudante: 'es-tu-DÃN-chi',
  medico: 'MÉ-dyi-{ku|ka}',
  'trabalho-em': 'tra-BA-liu ẽi Ũ-ma ẽn-PRÊ-za',
  escritorio: 'es-kri-TÓ-riu',
  'home-office': 'tra-BA-liu dyi KA-za',
  'trabalho-com': 'tra-BA-liu kõ tek-no-lo-ZHI-a',
  empresa: 'ẽn-PRÊ-za',
  chefe: 'SHÉ-fi',
  'estou-bem': 'es-TÔU bẽi',
  cansado: 'es-TÔU kãn-SA-{du|da}',
  ocupado: 'es-TÔU o-ku-PA-{du|da}',
  to: 'TÔ bẽi',
  ta: 'TA bõ',
  feliz: 'es-TÔU fe-LÍS',

  // Unidad 3
  n1: 'ũ / Ũ-ma',
  n2: 'DÔIS / DU-as',
  n3: 'TRÊS',
  n4: 'KUA-tru',
  n5: 'SĨN-ku',
  n6: 'SÊIS',
  n7: 'SÉ-chi',
  n8: 'ÔI-tu',
  n9: 'NÓ-vi',
  n10: 'DÉS',
  n0: 'ZÉ-ru',
  'quantos-anos': 'KUÃN-tus Ã-nus vo-SÊ tẽi',
  'tenho-anos': 'TÊ-ñu … Ã-nus',
  n20: 'VĨN-chi',
  n30: 'TRĨN-ta',
  n40: 'kua-RẼN-ta',
  n15: 'KĨN-zi',
  e: 'VĨN-chi i SĨN-ku',
  celular: 'KUÁU é u sêu se-lu-LAR',
  zap: 'mi PA-sa sêu uats-ÁP',
  'meu-numero': 'méu NU-me-ru é',
  arroba: 'a-JÔ-ba',
  ponto: 'PÕN-tu kõ',
  email: 'KUÁU é u sêu i-MÊIU',

  // Unidad 4
  queria: 'éu ke-RI-a ũ ka-FÉ, pur fa-VÔR',
  'me-ve': 'mi VÊ ũ SU-ku',
  suco: 'SU-ku dyi la-RÃN-zha',
  agua: 'Á-gua sẽi GÁS',
  'pao-de-queijo': 'pãu dyi KÊI-zhu',
  cafezinho: 'ka-fe-ZI-ñu',
  'cafe-da-manha': 'ka-FÉ da ma-ÑÃ',
  almoco: 'au-MÔ-su',
  jantar: 'zhãn-TAR',
  cardapio: 'kar-DA-piu',
  copo: 'ũ KÓ-pu dyi Á-gua',
  gostoso: 'ki gos-TÔ-zu',
  'quanto-custa': 'KUÃN-tu KUS-ta',
  'a-conta': 'a KÕN-ta, pur fa-VÔR',
  cartao: 'kar-TÃU u dyi-ÑÊI-ru',
  pix: 'PÓ-dyi SÊR nu PÍK-si',
  reais: 'DÉS je-ÁIS',
  'pode-ser': 'PÓ-dyi SÊR',

  // Unidad 5
  trabalhar: 'tra-ba-LIAR',
  acordar: 'a-kor-DAR',
  'tomar-banho': 'to-MAR BÃ-ñu',
  estudar: 'es-tu-DAR',
  almocar: 'au-mo-SAR',
  chegar: 'she-GAR',
  'que-horas': 'ki Ó-ras SÃU',
  'sao-tres': 'SÃU TRÊS Ó-ras',
  'e-uma': 'É Ũ-ma Ó-ra',
  'e-meia': 'TRÊS i MÊI-a',
  'meio-dia': 'MÊI-u DYI-a',
  'as-oito': 'as ÔI-tu',
  'a-gente': 'a ZHẼN-chi',
  'a-gente-trabalha': 'a ZHẼN-chi tra-BA-lia ZHŨN-tu',
  depois: 'dyi-PÔIS',
  antes: 'ÃN-chis',
  sempre: 'SẼN-pri',
  'as-vezes': 'as VÊ-zis',
};

/** Leyenda que se muestra al tocar "¿Cómo leo esto?". */
export const pronunciationLegend: { sign: string; meaning: string }[] = [
  { sign: 'MAYÚS', meaning: 'Sílaba fuerte' },
  { sign: 'ã õ ẽ ĩ ũ', meaning: 'Vocal nasal: dila sacando aire por la nariz' },
  { sign: 'sh', meaning: 'Como "shhh" cuando pides silencio' },
  { sign: 'zh', meaning: '"sh" con voz, como la "ll" de Argentina' },
  { sign: 'z', meaning: 'Una "s" que zumba, como abeja' },
  { sign: 'j', meaning: 'La "j" suave de México (así suena la R fuerte)' },
  { sign: 'dyi / chi', meaning: 'Así suenan "di" y "ti" en Brasil' },
];
