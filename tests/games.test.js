import test from 'node:test'
import assert from 'node:assert/strict'
import { split, validate, restore, stats, today } from '../src/utils/games.js'
import { aggregate } from '../src/utils/stats.js'

const line = {
  ...Object.fromEntries(Object.keys(stats).map(k=>[k,0])),
  id:'g-1', playerId:'g-2', playerName:'Test', date:today(), season:'1', opponent:'Test opponent'
}
test('a corner three, missed three and made layup also count toward FG',()=>{
  const shots=[{x:15,y:25,made:true},{x:250,y:330,made:false},{x:250,y:65,made:true}]
  assert.deepEqual(split(shots),{fgm:2,fga:3,fg3m:1,fg3a:2})
  const game={...line,shots,...split(shots),points:5}
  assert.equal(validate(game),undefined)
  assert.ok(validate({...game,points:6}))
  assert.ok(validate({...game,shots:shots.slice(1)}))
})
test('reject impossible splits and invalid backups',()=>{
  assert.ok(validate({...line,fga:1,fgm:1,fg3a:1,points:2}))
  assert.throws(()=>restore(JSON.stringify({version:2,games:[line,line]})))
  assert.deepEqual(restore(JSON.stringify({version:2,games:[line]})),[line])
})
test('points-only lines count toward scoring but never inflate true shooting',()=>{
  const result=aggregate([{...line,points:12},{...line,points:2,fgm:1,fga:2}])
  assert.equal(result.ppg,7)
  assert.equal(result.tsPct,0.5)
})
