import { test } from "node:test";
import assert from "node:assert/strict";
import { mapLayout } from "../lib/map-layout.ts";
const scope = { phases: [{name:"Discovery",weeks:1,outcome:""},{name:"Prototype",weeks:2,outcome:""},{name:"Build",weeks:4,outcome:""},{name:"Launch",weeks:1,outcome:""}] };
test("map layout is stable, ordered and non-overlapping",()=>{const a=mapLayout(scope),b=mapLayout(scope);assert.deepEqual(a,b);for(let i=1;i<a.stations.length;i++)assert.ok(a.stations[i].x>a.stations[i-1].x);assert.equal(new Set(a.stations.map(x=>`${x.x},${x.y}`)).size,a.stations.length);});
