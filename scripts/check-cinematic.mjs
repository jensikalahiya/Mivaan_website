import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:5173/',{waitUntil:'networkidle'});
await page.waitForTimeout(1200);
async function seek(f){await page.evaluate(f=>{const e=document.querySelector('#journey');window.scrollTo(0,e.offsetTop+(e.offsetHeight-innerHeight)*f)},f);await page.waitForFunction(f=>Math.abs(Number(document.querySelector('#journey').dataset.progress)-f)<.002,f);await page.waitForTimeout(250);return page.locator('#journey').getAttribute('data-camera')}
const desk=await seek(.88);await seek(.43);const returned=await seek(.88);assert.equal(desk,returned,'Reverse scrolling must return to the same camera position');await page.waitForTimeout(600);assert.equal(await page.locator('#journey').getAttribute('data-camera'),desk,'Camera must hold its position when scroll stops');
for(const [name,f]of [['earth',.1],['aerial',.43],['entry',.79],['phone',.95]]){await seek(f);await page.screenshot({path:`reference/journey-${name}.png`});}
await page.getByRole('link',{name:'Skip to services',exact:true}).click();await page.waitForTimeout(1500);assert.ok(await page.locator('#services').evaluate(e=>e.getBoundingClientRect().top<150),'Skip must leave the cinematic journey');
await page.setViewportSize({width:390,height:844});await seek(.43);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Mobile must not overflow');await page.screenshot({path:'reference/journey-mobile-street.png'});await seek(.9);await page.screenshot({path:'reference/journey-mobile-shop.png'});
await page.emulateMedia({reducedMotion:'reduce'});await page.reload({waitUntil:'networkidle'});assert.ok(await page.locator('#journey').evaluate(e=>e.classList.contains('reduced')),'Reduced motion mode must be recognised');
assert.deepEqual(errors,[],'No browser runtime errors');console.log('PASS: forward/reverse camera, pause, skip, mobile layout, reduced motion, runtime errors.');
}finally{await browser.close()}
