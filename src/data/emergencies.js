import { colors } from '../theme';

export const emergencies = [
  {
    id: '1',
    title: 'Atragantamiento',
    subtitle: 'Maniobra de Heimlich para adultos',
    icon: 'fast-food-outline',
    color: '#FF2A55',
    category: 'General',
    tags: ['comida', 'ahogo', 'objeto', 'respirar', 'tos'],
    steps: [
      {
        text: 'Pregunte: "¿Te estás ahogando?"\nSi puede hablar o toser fuerte, deje que siga tosiendo.',
        speech: 'Pregunta si se está ahogando. Si la persona puede toser fuerte o hablar, no intervengas y anímala a seguir tosiendo.',
      },
      {
        text: 'Si no puede hablar, toser ni respirar, colóquese detrás de la persona.',
        speech: 'Si la persona no puede respirar, hablar ni toser, colócate inmediatamente detrás de ella.',
      },
      {
        text: 'Rodee su cintura con sus brazos. Cierre el puño de una mano.',
        speech: 'Rodea su cintura con tus brazos y cierra el puño de una de tus manos.',
      },
      {
        text: 'Coloque el pulgar del puño justo arriba del ombligo, debajo de las costillas.',
        speech: 'Coloca el lado del pulgar de tu puño justo por encima del ombligo de la persona, bien debajo de las costillas.',
      },
      {
        text: 'Presione fuerte hacia adentro y hacia arriba con un movimiento rápido.',
        speech: 'Sujeta tu puño con la otra mano y presiona con fuerza hacia adentro y hacia arriba, como si intentaras levantar a la persona.',
      },
      {
        text: 'Repita las presiones hasta que el objeto sea expulsado o la persona pierda el conocimiento.',
        speech: 'Repite estos movimientos rápidos y fuertes hasta que el objeto sea expulsado o la persona pierda el conocimiento. Si se desmaya, inicia maniobras de RCP.',
      },
    ],
  },
  {
    id: '2',
    title: 'Paro Cardíaco (RCP)',
    subtitle: 'Reanimación solo con las manos',
    icon: 'heart-outline',
    color: '#FF2A55',
    category: 'Cardio',
    tags: ['corazon', 'infarto', 'no respira', 'inconsciente', 'muerte'],
    steps: [
      {
        text: 'Verifique si la escena es segura.\nToque el hombro y grite: "¿Estás bien?"',
        speech: 'Asegúrate de que el lugar sea seguro. Toca a la persona del hombro y grita con fuerza: ¿Estás bien?',
      },
      {
        text: 'Si no responde y no respira, llame al 131 de inmediato.',
        speech: 'Si no responde y no respira con normalidad, llama o pide a alguien que llame al 131 de inmediato.',
      },
      {
        text: 'Coloque el talón de una mano en el centro del pecho (esternón).',
        speech: 'Coloca el talón de una mano en el centro del pecho de la persona y la otra mano encima entrelazando los dedos.',
      },
      {
        text: 'Presione fuerte y rápido (al menos 5 cm de profundidad).',
        speech: 'Presiona fuerte y rápido. Debes hundir el pecho al menos 5 centímetros.',
        showTimer: true,
      },
      {
        text: 'Mantenga un ritmo de 100 a 120 compresiones por minuto.',
        speech: 'Mantén un ritmo constante de 100 a 120 compresiones por minuto. Sigue el ritmo del metrónomo que aparecerá en pantalla.',
      },
      {
        text: 'No interrumpa hasta que llegue la ambulancia o la persona se mueva.',
        speech: 'No te detengas hasta que llegue la ayuda médica profesional o la persona muestre signos de vida.',
      },
    ],
  },
  {
    id: '3',
    title: 'Convulsiones',
    subtitle: 'Protección y manejo de crisis',
    icon: 'flash-outline',
    color: '#9D00FF',
    category: 'Neurologico',
    tags: ['ataque', 'epilepsia', 'sacudidas', 'espuma', 'cerebro'],
    steps: [
      {
        text: 'Mantenga la calma y tome el tiempo de inicio de la crisis.',
        speech: 'Mantén la calma. Es importante que mires el reloj para saber cuánto dura la crisis.',
      },
      {
        text: 'Despeje el área de objetos duros o filosos.',
        speech: 'Despeja el área alrededor de la persona. Aleja cualquier objeto duro o filoso con el que pueda golpearse.',
      },
      {
        text: 'Ponga algo suave bajo su cabeza (como una chaqueta doblada).',
        speech: 'Coloca algo suave y plano bajo su cabeza, como una chaqueta o una almohada, para evitar golpes contra el suelo.',
      },
      {
        text: 'Afloje ropa ajustada alrededor del cuello (corbatas, camisas).',
        speech: 'Afloja cualquier prenda que apriete el cuello, como corbatas o cuellos de camisa, para facilitar la respiración.',
      },
      {
        text: 'NO ponga nada en su boca. NO intente sujetar a la persona.',
        speech: 'Atención. No intentes sujetar a la persona ni pongas nada dentro de su boca. Podrías causarle una lesión.',
      },
      {
        text: 'Al terminar la crisis, gírela suavemente hacia un lado (posición de seguridad).',
        speech: 'Cuando las sacudidas terminen, gira a la persona suavemente hacia un lado en posición de seguridad para ayudar a despejar las vías respiratorias.',
      },
    ],
  },
  {
    id: '4',
    title: 'Quemaduras',
    subtitle: 'Tratamiento inicial de lesiones térmicas',
    icon: 'flame-outline',
    color: '#FF8C00',
    category: 'General',
    tags: ['fuego', 'calor', 'quemado', 'piel', 'ampollas'],
    steps: [
      {
        text: 'Detenga el proceso de la quemadura. Aleje a la persona de la fuente de calor.',
        speech: 'Lo primero es detener la quemadura. Aleja a la persona del fuego, vapor o superficie caliente inmediatamente.',
      },
      {
        text: 'Refresque la quemadura con agua corriente templada por 20 minutos.',
        speech: 'Refresca la zona quemada con agua corriente de la llave, templada o fresca, durante al menos 20 minutos. No uses hielo ni agua helada.',
      },
      {
        text: 'Retire joyas o ropa ajustada antes de que la zona se hinche.',
        speech: 'Si es posible, quita suavemente relojes, anillos o ropa ajustada de la zona antes de que comience a inflamarse.',
      },
      {
        text: 'Cubra la quemadura con papel film o un apósito limpio y seco.',
        speech: 'Cubre la zona con papel film de cocina o un apósito limpio que no suelte pelusas. No apliques cremas, mantequilla ni remedios caseros.',
      },
      {
        text: 'NO rompa las ampollas.',
        speech: 'Atención. No rompas ninguna ampolla que se haya formado, ya que esto aumenta el riesgo de infección.',
      },
    ],
  },
  {
    id: '5',
    title: 'Hemorragias',
    subtitle: 'Control de sangrado abundante',
    icon: 'water-outline',
    color: '#FF2A55',
    category: 'Trauma',
    tags: ['sangre', 'corte', 'herida', 'arteria', 'hemorragia'],
    steps: [
      {
        text: 'Aplique presión directa sobre la herida con una gasa o tela limpia.',
        speech: 'Aplica presión firme y constante directamente sobre la herida usando una gasa, paño limpio o tus manos si es necesario.',
      },
      {
        text: 'Si la tela se empapa de sangre, NO la retire. Ponga otra encima.',
        speech: 'Si la sangre atraviesa la tela, no la quites. Coloca otra tela limpia encima y sigue presionando con más fuerza.',
      },
      {
        text: 'Si es una extremidad y el sangrado no para, mantenga la presión.',
        speech: 'Mantén la presión sin soltar en ningún momento. La presión constante es la clave para detener el sangrado.',
      },
      {
        text: 'Solo use torniquete si el sangrado es masivo y no se detiene con presión.',
        speech: 'Solo si el sangrado es masivo, como la pérdida de un miembro, y la presión no funciona, considera usar un torniquete por encima de la herida.',
      },
    ],
  },
  {
    id: '6',
    title: 'Fracturas',
    subtitle: 'Inmovilización de extremidades',
    icon: 'bandage-outline',
    color: '#FFD600',
    category: 'Trauma',
    tags: ['hueso', 'roto', 'caida', 'brazo', 'pierna', 'golpe'],
    steps: [
      {
        text: 'NO intente alinear el hueso ni mover a la persona si sospecha lesión de cuello o espalda.',
        speech: 'No intentes enderezar el hueso. Si sospechas una lesión en el cuello o la espalda, no muevas a la persona bajo ninguna circunstancia.',
      },
      {
        text: 'Controle cualquier sangrado aplicando presión alrededor del hueso.',
        speech: 'Si hay una herida abierta, controla el sangrado presionando alrededor del hueso que sobresale, no directamente sobre él.',
      },
      {
        text: 'Inmovilice la zona afectada en la posición en que se encuentre.',
        speech: 'Inmoviliza la extremidad usando tablillas, cartones o revistas enrolladas, sujetándolas suavemente con vendas o tela.',
      },
      {
        text: 'Aplique hielo envuelto en un paño para reducir la inflamación.',
        speech: 'Aplica compresas frías o hielo envuelto en un paño sobre la zona para ayudar a calmar el dolor y bajar la hinchazón.',
      },
    ],
  },
  {
    id: '7',
    title: 'Intoxicación',
    subtitle: 'Envenenamiento por ingesta',
    icon: 'skull-outline',
    color: '#00FF9D',
    category: 'Toxicologico',
    tags: ['veneno', 'quimico', 'pastillas', 'droga', 'cloro'],
    steps: [
      {
        text: 'Identifique qué sustancia ingirió y en qué cantidad.',
        speech: 'Trata de identificar qué producto o sustancia ingirió la persona y hace cuánto tiempo.',
      },
      {
        text: 'NO provoque el vómito a menos que un profesional lo indique.',
        speech: 'Importante. No provoques el vómito ni des de beber nada a la persona a menos que un centro de toxicología lo indique expresamente.',
      },
      {
        text: 'Si el producto está en la piel o ojos, enjuague con abundante agua.',
        speech: 'Si el tóxico salpicó la piel o los ojos, lava con abundante agua corriente durante al menos 15 minutos.',
      },
      {
        text: 'Guarde el envase del producto para mostrarlo a los médicos.',
        speech: 'Busca el envase del producto o los restos de lo que ingirió y llévalos contigo al centro de urgencias.',
      },
    ],
  },
  {
    id: '8',
    title: 'Anafilaxia',
    subtitle: 'Reacción alérgica grave',
    icon: 'medical-outline',
    color: '#00D0FF',
    category: 'General',
    tags: ['alergia', 'mani', 'abeja', 'ronchas', 'garganta', 'aire'],
    steps: [
      {
        text: 'Busque signos: dificultad para respirar, hinchazón de cara/lengua o ronchas.',
        speech: 'Observa si hay dificultad severa para respirar, silbidos en el pecho o si se le hincha la cara, los labios o la lengua.',
      },
      {
        text: 'Pregunte si tiene un autoinyector de epinefrina (EpiPen).',
        speech: 'Pregunta a la persona si tiene un autoinyector de adrenalina o epinefrina y ayúdale a usarlo inmediatamente.',
      },
      {
        text: 'Inyecte en la parte externa del muslo y mantenga presionado 10 segundos.',
        speech: 'Inyecta el dispositivo en la parte lateral externa del muslo. Mantén la aguja ahí durante 10 segundos antes de retirarla.',
      },
      {
        text: 'Recueste a la persona de espaldas con las piernas elevadas.',
        speech: 'Acuesta a la persona boca arriba y elévale las piernas si no tiene problemas para respirar.',
      },
    ],
  },
];
