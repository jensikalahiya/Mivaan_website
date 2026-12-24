# Regenerate the two transparent GIFs from the original brand PNG assets.
param([switch]$CuteOnly)
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Collections.Generic;
using System.Linq;
public static class MascotGif {
  static double Smooth(double t) { t=Math.Max(0,Math.Min(1,t));return t*t*(3-2*t); }
  static double Bell(double x,double lo,double hi,double edge) { return Smooth((x-lo)/edge)*Smooth((hi-x)/edge); }
  // Compress the luminous eye arc for a brief blink, preserving the rest of the visor.
  static double BlinkEye(double u,double v,double left,double right,double center,double inner,double outer,double scale) {
    double blend=Bell(u,left,right,.018);
    double d=v-center,a=Math.Abs(d);
    if(blend<=0 || a>=outer || scale>=1) return 0;
    double narrow=inner*scale;
    double mapped=a<=narrow ? a/scale : inner+(a-narrow)*(outer-inner)/(outer-narrow);
    return (Math.Sign(d)*mapped-d)*blend;
  }
  // Distance to a round-ended segment for the glowing sideways triangular wink.
  static double SegmentDistance(double x,double y,double ax,double ay,double bx,double by) {
    double vx=bx-ax,vy=by-ay;
    double t=Math.Max(0,Math.Min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy)));
    double dx=x-(ax+t*vx),dy=y-(ay+t*vy);
    return Math.Sqrt(dx*dx+dy*dy);
  }
  static int Mix(int a,int b,double t) { return (int)Math.Round(a+(b-a)*Math.Max(0,Math.Min(1,t))); }
  static void CuteWink(double sx,double sy,int w,int h,double amount,ref int red,ref int green,ref int blue) {
    if(amount<=0) return;
    double u=sx/w,v=sy/h;
    // Only the mascot's left eye (viewer right) changes. Preserve visor reflections outside the eye.
    double mask=Bell(u,.485,.665,.018)*Bell(v,.224,.333,.018);
    double erase=mask*amount;
    red=Mix(red,13,erase);green=Mix(green,9,erase);blue=Mix(blue,8,erase);
    double d=Math.Min(SegmentDistance(sx,sy,.535*w,.272*h,.602*w,.254*h),
                      SegmentDistance(sx,sy,.535*w,.272*h,.599*w,.294*h));
    double halo=Math.Exp(-d*d/(2*Math.Pow(.009*h,2)))*amount;
    double core=Smooth((.0055*h-d)/(.0025*h))*amount;
    red=Mix(red,255,halo*.91);green=Mix(green,91,halo*.84);blue=Mix(blue,5,halo*.65);
    red=Mix(red,255,core);green=Mix(green,242,core);blue=Mix(blue,194,core);
  }
  class Bucket {
    public List<int> ids;
    public int Count,axis,span;
    public Bucket(List<int> i,int[] hist) {
      ids=i;int[] min={31,31,31},max={0,0,0};
      foreach(int k in ids) { Count+=hist[k];int[] c={k>>10,(k>>5)&31,k&31};for(int a=0;a<3;a++){min[a]=Math.Min(min[a],c[a]);max[a]=Math.Max(max[a],c[a]);}}
      for(int a=0;a<3;a++)if(max[a]-min[a]>span){span=max[a]-min[a];axis=a;}
    }
  }
  static Color[] Palette(int[] hist) {
    var ids=Enumerable.Range(0,32768).Where(i=>hist[i]>0).ToList();
    var boxes=new List<Bucket>{new Bucket(ids,hist)};
    while(boxes.Count<255) {
      var b=boxes.Where(q=>q.ids.Count>1).OrderByDescending(q=>(double)q.span*Math.Sqrt(q.Count)).FirstOrDefault();
      if(b==null)break;
      int shift=(2-b.axis)*5;b.ids.Sort((a,c)=>((a>>shift)&31).CompareTo((c>>shift)&31));
      int total=0,cut=0;for(;cut<b.ids.Count-1;cut++){total+=hist[b.ids[cut]];if(total>=b.Count/2)break;}
      cut=Math.Min(b.ids.Count-1,cut+1);boxes.Remove(b);boxes.Add(new Bucket(b.ids.GetRange(0,cut),hist));boxes.Add(new Bucket(b.ids.GetRange(cut,b.ids.Count-cut),hist));
    }
    Color[] p=new Color[256];p[0]=Color.FromArgb(0,0,0,0);
    for(int j=0;j<boxes.Count;j++){long r=0,g=0,b=0,n=0;foreach(int k in boxes[j].ids){int v=hist[k];n+=v;r+=((k>>10)*8+4)*v;g+=(((k>>5)&31)*8+4)*v;b+=((k&31)*8+4)*v;}p[j+1]=Color.FromArgb(255,(int)(r/n),(int)(g/n),(int)(b/n));}
    for(int j=boxes.Count+1;j<256;j++)p[j]=Color.Black;
    return p;
  }
  static int Key(int r,int g,int b){return ((r>>3)<<10)|((g>>3)<<5)|(b>>3);}
  static void WriteU16(BinaryWriter b,int n){b.Write((ushort)n);}
  static void Frame(BinaryWriter output,byte[] gif,int delay) {
    int globalSize=(gif[10]&128)!=0?3*(2<<(gif[10]&7)):0;
    int at=13+globalSize, trans=0;
    while(at<gif.Length && gif[at]!=0x2c) {
      if(gif[at++]!=0x21)throw new Exception("GIF block invalid");
      int label=gif[at++];
      if(label==0xf9 && gif[at]==4 && (gif[at+1]&1)!=0)trans=gif[at+4];
      while(gif[at]!=0){at+=gif[at]+1;}at++;
    }
    output.Write(new byte[]{0x21,0xf9,4,9});WriteU16(output,delay);output.Write((byte)trans);output.Write((byte)0);
    int desc=at;int packed=gif[at+9];int localSize=(packed&128)!=0?3*(2<<(packed&7)):0;
    output.Write(gif,desc,9);
    output.Write((byte)((packed&0x40)|0x80|(localSize>0?packed&7:gif[10]&7)));
    output.Write(gif,localSize>0?desc+10:13,localSize>0?localSize:globalSize);
    at=desc+10+localSize;
    int start=at; at++; while(gif[at]!=0)at+=gif[at]+1;at++;
    output.Write(gif,start,at-start);
  }
  public static void Make(string src,string dest,int width,bool standing,bool cute) {
    using(var original=new Bitmap(src)) {
      int w=width,h=(int)Math.Round(original.Height*(double)w/original.Width);
      using(var scaled=new Bitmap(w,h,PixelFormat.Format32bppArgb)) {
        using(var g=Graphics.FromImage(scaled)){g.CompositingMode=CompositingMode.SourceCopy;g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.DrawImage(original,0,0,w,h);}
        var rect=new Rectangle(0,0,w,h);
        var d=scaled.LockBits(rect,ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);
        byte[] source=new byte[d.Stride*h];Marshal.Copy(d.Scan0,source,0,source.Length);int stride=d.Stride;scaled.UnlockBits(d);
        int[] hist=new int[32768];for(int y=0;y<h;y++)for(int x=0;x<w;x++){int i=y*stride+x*4;if(source[i+3]>=105)hist[Key(source[i+2],source[i+1],source[i])]++;}
        Color[] p=Palette(hist);byte[] lut=new byte[32768];
        for(int k=0;k<32768;k++){int r=(k>>10)*8+4,g=((k>>5)&31)*8+4,b=(k&31)*8+4;int best=1,dist=int.MaxValue;for(int j=1;j<256;j++){int dr=r-p[j].R,dg=g-p[j].G,db=b-p[j].B;int e=dr*dr+dg*dg+db*db;if(e<dist){dist=e;best=j;}}lut[k]=(byte)best;}
        using(var output=new BinaryWriter(File.Create(dest))) {
          output.Write(System.Text.Encoding.ASCII.GetBytes("GIF89a"));WriteU16(output,w);WriteU16(output,h);
          output.Write(new byte[]{0x70,0,0}); // Every frame carries an adaptive colour table.
          output.Write(new byte[]{0x21,0xff,11});output.Write(System.Text.Encoding.ASCII.GetBytes("NETSCAPE2.0"));output.Write(new byte[]{3,1,0,0,0});
          const int frames=32;
          using(var bmp=new Bitmap(w,h,PixelFormat.Format8bppIndexed)){
            var pal=bmp.Palette;for(int i=0;i<256;i++)pal.Entries[i]=p[i];bmp.Palette=pal;
            for(int f=0;f<frames;f++){
              double t=2*Math.PI*f/frames;
              double blink=cute?1:(f==18?.52:f==19?.15:f==20?.58:1);
              double wink=cute?Smooth((f-10)/2.0)*(1-Smooth((f-16)/2.0)):0;
              double tiltPhase=Math.Max(0,Math.Min(1,(f-2)/22.0));
              double tilt=cute?.085*Math.Sin(Math.PI*tiltPhase):0;
              var bd=bmp.LockBits(rect,ImageLockMode.WriteOnly,PixelFormat.Format8bppIndexed);
              byte[] pix=new byte[bd.Stride*h];
              for(int y=0;y<h;y++)for(int x=0;x<w;x++){
                double u=x/(double)w,v=y/(double)h;
                double dy=0,dx=0;
                if(cute) {
                  // Smooth head-only tilt about the neck, tapering before the scarf and body.
                  double headWeight=1-Smooth((v-.305)/.125);
                  double cx=.46*w,cy=.365*h,ax=x-cx,ay=y-cy;
                  double sourceX=cx+Math.Cos(tilt)*ax+Math.Sin(tilt)*ay;
                  double sourceY=cy-Math.Sin(tilt)*ax+Math.Cos(tilt)*ay;
                  dx+=(x-sourceX)/w*headWeight;
                  dy+=(y-sourceY)/h*headWeight;
                  double heldLogo=Bell(u,.19,.73,.12)*Bell(v,.44,.69,.075);
                  dy+=.004*Math.Sin(t*2)*heldLogo;
                  double scarf=Smooth((u-.67)/.29)*Bell(v,.33,.56,.045);
                  dy+=.018*Math.Sin(t*2-u*10)*scarf;
                } else if(standing) {
                  double wave=Smooth((.37-u)/.30)*Bell(v,.245,.49,.055);
                  dy+=(.012+.016*Math.Sin(t*2))*wave;dx+=.006*Math.Sin(t*2+.6)*wave;
                  double scarf=Smooth((u-.68)/.27)*Bell(v,.32,.58,.045);
                  dy+=.020*Math.Sin(t*2-u*10)*scarf;
                } else {
                  double fingers=Bell(u,.38,.57,.045)*Bell(v,.64,.74,.018);
                  dy+=.009*Math.Sin(t*4+u*16)*fingers;
                  double scarf=Smooth((u-.76)/.20)*Bell(v,.48,.77,.045);
                  dy+=.025*Math.Sin(t*2-u*10)*scarf;
                  double head=Bell(v,0,.5,.12);
                  dx+=.004*Math.Sin(t)*head;dy+=.004*Math.Sin(t*2)*head;
                }
                double sx=x-dx*w,sy=y-dy*h;
                if(blink<1) {
                  double eyeX=sx/w,eyeY=sy/h;
                  if(cute) {
                    sy+=h*(BlinkEye(eyeX,eyeY,.295,.451,.244,.027,.052,blink)
                          +BlinkEye(eyeX,eyeY,.492,.645,.271,.031,.058,blink));
                  } else if(standing) {
                    sy+=h*(BlinkEye(eyeX,eyeY,.307,.455,.243,.023,.044,blink)
                          +BlinkEye(eyeX,eyeY,.475,.638,.252,.023,.044,blink));
                  } else {
                    sy+=h*(BlinkEye(eyeX,eyeY,.305,.444,.326,.028,.056,blink)
                          +BlinkEye(eyeX,eyeY,.474,.625,.325,.028,.056,blink));
                  }
                }
                if(sx<0||sy<0||sx>w-1||sy>h-1)continue;
                int xx=(int)sx,yy=(int)sy,x1=Math.Min(xx+1,w-1),y1=Math.Min(yy+1,h-1);
                double fx=sx-xx,fy=sy-yy;
                int a0=yy*stride+xx*4,a1=yy*stride+x1*4,a2=y1*stride+xx*4,a3=y1*stride+x1*4;
                double q0=(1-fx)*(1-fy)*source[a0+3],q1=fx*(1-fy)*source[a1+3],q2=(1-fx)*fy*source[a2+3],q3=fx*fy*source[a3+3],alpha=q0+q1+q2+q3;
                if(alpha<105)continue;
                int blue=(int)((q0*source[a0]+q1*source[a1]+q2*source[a2]+q3*source[a3])/alpha);
                int green=(int)((q0*source[a0+1]+q1*source[a1+1]+q2*source[a2+1]+q3*source[a3+1])/alpha);
                int red=(int)((q0*source[a0+2]+q1*source[a1+2]+q2*source[a2+2]+q3*source[a3+2])/alpha);
                if(cute && wink>0)CuteWink(sx,sy,w,h,wink,ref red,ref green,ref blue);
                pix[y*bd.Stride+x]=lut[Key(red,green,blue)];
              }
              Marshal.Copy(pix,0,bd.Scan0,pix.Length);bmp.UnlockBits(bd);
              using(var ms=new MemoryStream()){bmp.Save(ms,ImageFormat.Gif);Frame(output,ms.ToArray(),9);}
            }
          }
          output.Write((byte)0x3b);
        }
      }
    }
  }
}
"@
$root = Split-Path -Parent $PSScriptRoot
if ($CuteOnly) { $poses = @('about-cute') } else { $poses = @('about','seated','about-cute') }
foreach ($pose in $poses) {
  $src=Join-Path $root "public/images/mivaan-$pose.png"
  $dest=Join-Path $root $(if($pose -eq 'about-cute'){'public/images/mivaan-about-cute-wink.gif'}else{"public/images/mivaan-$pose.gif"})
  [MascotGif]::Make($src,$dest, $(if($pose -eq 'seated'){512}else{480}), ($pose -ne 'seated'), ($pose -eq 'about-cute'))
  Get-Item $dest | Select-Object Name,Length
}
