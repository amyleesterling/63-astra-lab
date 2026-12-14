// One example per sense. A neuron can have several other partners.
window.partners = {
  sight: {
    input: 'A tiny flash makes the rod release less of a chemical called glutamate.',
    partner: 'A rod bipolar cell listens for that drop. When glutamate falls, the bipolar cell’s voltage rises.',
    onward: 'It excites an AII amacrine cell, which shares electric current with ON cone bipolar cells.',
    source: 'https://www.ncbi.nlm.nih.gov/books/NBK11555/',
    citation: 'Webvision · The rod circuit'
  },
  hearing: {
    input: 'Sound bends the bristles. A bend toward the tallest row raises the hair cell’s voltage.',
    partner: 'At a ribbon near its base, the hair cell releases glutamate onto a type I spiral ganglion neuron.',
    onward: 'That neuron sends electrical pulses along the auditory nerve to cells in the brainstem’s cochlear nuclei.',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8127127/',
    citation: 'Encoding sound in the cochlea'
  },
  touch: {
    input: 'A vibration squeezes the layers around a nerve ending in your fingertip.',
    partner: 'That ending belongs to a neuron that reaches the brainstem. It signals to cells in the cuneate nucleus there.',
    onward: 'Those neurons send the signal across the midline toward the thalamus, a relay deep inside your brain.',
    source: 'https://www.ncbi.nlm.nih.gov/books/NBK542288/?report=reader',
    citation: 'StatPearls · Vibratory sense'
  },
  smell: {
    input: 'Orange peel releases molecules that bind to sensors on tiny hairs. The cell wearing those hairs is a neuron.',
    partner: 'The sensory neuron talks to mitral and tufted cells in a tiny tangle called a glomerulus just above your nose.',
    onward: 'Mitral cells carry signals to smell cortex, where patterns from many tangles help you recognize an orange.',
    source: 'https://www.ncbi.nlm.nih.gov/books/NBK11158/',
    citation: 'Neuroscience · The olfactory bulb'
  },
  taste: {
    input: 'Sugar dissolved in saliva binds to sweet receptors at the tip of a taste cell.',
    partner: 'The taste cell releases a molecule called ATP. It opens tiny gates on a nearby taste nerve ending.',
    onward: 'Near the tongue tip, this neuron sends pulses along a branch of the facial nerve to the brainstem.',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8627464/',
    citation: 'ATP signaling in taste buds'
  },
  balance: {
    input: 'As you start turning right, fluid lags behind and tilts hair bundles in your right horizontal canal.',
    partner: 'The hair cell releases more glutamate onto a vestibular nerve ending. That neuron fires faster.',
    onward: 'It alerts the vestibular nuclei in your brainstem. They help turn your eyes left to keep your view steady.',
    source: 'https://www.ncbi.nlm.nih.gov/sites/books/NBK532978/',
    citation: 'StatPearls · The vestibular system'
  },
  position: {
    input: 'Straighten your elbow. A sensory neuron’s branching tip, the group Ia ending, stretches inside your biceps.',
    partner: 'In the spinal cord, a branch of this sensory neuron directly excites motor neurons that tell your biceps to contract.',
    onward: 'That short loop is a stretch reflex. Other branches send clues about your elbow’s angle toward your brain.',
    source: 'https://www.ncbi.nlm.nih.gov/books/NBK10809/',
    citation: 'Neuroscience · The stretch reflex'
  },
  cold: {
    input: 'A cool glass opens tiny gates called TRPM8 in the bare tip of a sensory neuron.',
    partner: 'The tip is part of a neuron that talks to cells in the dorsal horn, at the back of your spinal cord.',
    onward: 'One route crosses the cord and climbs toward the thalamus, carrying clues about how cold the glass feels.',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6670358/',
    citation: 'Tracing cold-sensitive neurons in mice'
  }
}
