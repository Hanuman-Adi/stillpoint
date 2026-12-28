import assert from 'node:assert/strict'
import { classifyShareMessage } from './shareLogic.js'

assert.equal(classifyShareMessage('I want to die, but I also feel hopeful.'), 'danger')
assert.equal(classifyShareMessage('mala jagaycha nahi'), 'danger')
assert.equal(classifyShareMessage('I feel sad and angry.'), 'negative')
assert.equal(classifyShareMessage('I passed my exam and feel proud.'), 'positive')
assert.equal(classifyShareMessage('The rain stopped outside.'), 'unclear')
assert.equal(classifyShareMessage('I am happy, but also anxious.'), 'negative')
assert.equal(classifyShareMessage('I am not happy about passing.'), 'negative')
assert.equal(classifyShareMessage('Not good, even though I won.'), 'negative')
assert.equal(classifyShareMessage("I can't believe I won!"), 'positive')

console.log('shareLogic tests passed!')
