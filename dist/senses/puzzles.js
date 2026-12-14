// Each pair sets [slider value, alternate condition] on the gallery instrument.
window.puzzles = {
  sight: {
    question: 'Two dim stars send the same amount of light energy to your eye each second. In night vision, which stands out more?',
    options: ['Deep red at 650 nm', 'Blue-green at 507 nm'],
    answer: 1,
    why: 'Night vision peaks near 507 nm. A rod catching more light releases less glutamate, and its bipolar neighbor responds to that drop. A rod alone can’t tell you the color.',
    setup: [650, false], reveal: [507, false]
  },
  hearing: {
    question: 'Count the two waves at 200 Hz. Take the note up one octave to 400 Hz. How many waves now fit in the same window?',
    options: ['Four shorter waves', 'Two taller waves'],
    answer: 0,
    why: 'Twice as many waves fit in ten milliseconds. Higher notes stir hair cells closer to the base of the cochlea. Those cells excite a different group of auditory nerve fibers.',
    setup: [200, false], reveal: [400, false]
  },
  touch: {
    question: 'A tiny motor buzzes at 250 Hz. Then it shakes your fingertip just as far, twice as fast. Which buzz is easier for this ending to detect?',
    options: ['The first buzz at 250 Hz', 'The faster buzz at 500 Hz'],
    answer: 0,
    why: 'This ending is especially sensitive near 250 Hz. At 500 Hz it can take a bigger shake to send a message up the nerve to the brainstem.',
    setup: [250, false], reveal: [500, false]
  },
  smell: {
    question: 'Half the scent receptors are busy. Double the orange scent from 10 to 20 units. How many receptors will be busy now?',
    options: ['All of them', 'About two in three'],
    answer: 1,
    why: 'A new molecule needs a free spot. In this model, the share rises from 50% to 67%. The neuron sends signals to the olfactory bulb. How strong the orange smells depends on many neurons together.',
    setup: [10, false], reveal: [20, false]
  },
  taste: {
    question: 'A small glass holds 8 g of sugar in 100 mL. A big one holds 16 g in 200 mL. Take one teaspoon from each. Which tastes sweeter if only sugar concentration counts?',
    options: ['The bigger glass', 'They tie'],
    answer: 1,
    why: 'Both have 80 grams per liter. Each spoon brings the same concentration to the taste cells. They pass the sweet message to nerve endings using a molecule called ATP.',
    setup: [8, false], reveal: [16, true]
  },
  balance: {
    question: 'Your merry-go-round has been turning right for nearly seven seconds. It stops. Which way does your right ear’s signal swing at that instant?',
    options: ['Below its resting level', 'Back up like the first turn'],
    answer: 0,
    why: 'Fluid keeps moving as your head stops. The hairs bend the other way and the right vestibular nerve slows down. That can make you feel as if you’re turning left.',
    setup: [7.9, false], reveal: [8, false]
  },
  position: {
    question: 'Stretch the muscle slowly, then quickly, to the same length. Which part of the trace will climb higher on the fast try?',
    options: ['The flat part at the end', 'The burst at the start'],
    answer: 1,
    why: 'The spindle senses speed as well as length. A brisk tug gives the sensory fiber a bigger early burst. It can alert motor neurons in the spinal cord. The two traces finish level in this model.',
    setup: [8, false], reveal: [8, true]
  },
  cold: {
    question: 'The skin starts at 25 °C. Can a warmer patch at 32 °C with menthol make the same share of cold gates open in this model?',
    options: ['Yes, the dot can stay just as high', 'No, the warmer dot must sit lower'],
    answer: 0,
    why: 'The dot stays halfway up. Menthol and cooling can both open TRPM8 gates. The nerve can signal coolness to the spinal cord even when the skin is warm. The exact match is a model choice.',
    setup: [25, false], reveal: [32, true]
  }
}
