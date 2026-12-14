    const neckFit = __NECK__;
    const handFit = __HAND__;
    function fitExpansion(ctx, pose, outfit, art, body) {
      const neck = neckFit[pose], hand = handFit[pose];
      if (neck && outfit.neck) {
        const cell = outfit.neck.cell;
        ctx.drawImage(art.neck, (cell%2)*627+104, Math.floor(cell/2)*627+14,
          420,597,neck.x,neck.y,neck.width,neck.height);
      }
      if (hand && outfit.hand) {
        const {x,y,angle,scale} = hand;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(angle*Math.PI/180);
        ctx.scale(scale,scale);
        ctx.drawImage(art.hand,0,627,600,627,-156,-473,600,627);
        ctx.restore();
        // Restore the fingers over the handle at this pose's grip.
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x+2,y-12);
        ctx.quadraticCurveTo(x+3,y+5,x-8,y+15);
        ctx.lineTo(x+10,y+18);
        ctx.lineTo(x+11,y-12);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(body,0,0);
        ctx.restore();
      }
    }
