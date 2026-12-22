export const fleet=[
 ['Stratos','S90 / Long-range airliner',870,6900,42,186,'Swept wings reduce drag at high cruise speeds. The raised tips help limit energy lost to wingtip vortices.','Two large turbofans move air around the engine core to produce most of the thrust.'],
 ['Vector','V12 / Executive jet',930,5100,19,12,'A slender swept wing suits the high cruise speed of this compact jet.','Rear-mounted engines keep the wings clear and place the main noise source behind the cabin.'],
 ['Kestrel','K40 / Regional turboprop',510,1800,29,48,'High wings leave room below the engines for a large propeller disc.','A turbine turns each six-blade propeller. The blades accelerate a large mass of air at regional cruise speeds.']
]
export function estimate(i,km,wind){
 const speed=fleet[i][2]+wind
 if(!(speed>0&&km>0))throw RangeError('Check distance and speed')
 return {minutes:Math.round(60*km/speed),speed,excess:Math.max(0,km-fleet[i][3])}
}
