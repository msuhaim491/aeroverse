import {test} from 'node:test'
import assert from 'node:assert/strict'
import {estimate,fleet} from './flight.mjs'
test('calm air',()=>assert.equal(estimate(0,1500,0).minutes,103))
test('headwind',()=>assert.equal(estimate(0,1500,-120).minutes,120))
test('tailwind',()=>assert.equal(estimate(1,1000,70).minutes,60))
test('boundary',()=>assert.equal(estimate(2,1800,0).excess,0))
test('fuel stop',()=>assert.equal(estimate(2,2000,0).excess,200))
test('invalid inputs',()=>{
 assert.throws(()=>estimate(0,-1,0))
 assert.throws(()=>estimate(2,100,-510))
})
test('slider range',()=>fleet.forEach((_,i)=>{
 for(let d=100;d<=7000;d+=50){
   let last=Infinity
   for(let w=-150;w<=150;w+=5){
     let {minutes}=estimate(i,d,w)
     assert(minutes>0&&minutes<=last)
     last=minutes
   }
 }
}))
