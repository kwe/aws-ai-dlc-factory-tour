#include <cstdint>
#include <cmath>
#include <cstring>
#include <algorithm>
using namespace std;
struct RGB {uint8_t r,g,b,a;};
constexpr int W=1920,H=1080;
inline uint8_t blend(int a,int b,int fac){return (a*(256-fac)+b*fac+128)>>8;}
inline RGB mix(RGB a,RGB b,int fac){return {blend(a.r,b.r,fac),blend(a.g,b.g,fac),blend(a.b,b.b,fac),255};}
inline int fw(float x){return int(256*clamp(x,0.f,1.f));}
extern "C" void compose(RGB*dst,const RGB*base,const RGB*src,int w,int h,int idx,float percent,float age,float remain) {
 memcpy(dst,base,W*H*4);
 int offx=(int)round(1920*.672-w*.5);
 int offy=(int)round(1080*.485-h*.5);
 float enter=idx?pow(max(0.,1.-age/.73),3):0;
 float vis=min(idx?min(1.f,age/.32f):1.f,idx<8?min(1.f,remain/.24f):1.f);
 if(vis<1.f||enter>0){
  for(int y=130;y<923;y++){
   for(int x=0;x<805;x++){
    int i=y*W+x;
    float blank=1-clamp((x-749)/50.f,0.f,1.f);
    int off=round(18*enter);
    dst[i]=mix(base[i-off*W],base[y*W+2],fw((1-vis)*blank));
   }
  }
 }
 offx+=round(65*enter);
 int strength=fw(vis);
 for(int j=max(-offy,0);j<min(h,H-offy);j++){
  RGB *out=dst+(j+offy)*W+offx;
  const RGB *in=src+(h-1-j)*w;
  int limit=min(w,W-offx);
  for(int k=0;k<limit;k++){
   const RGB p=in[k];
   if(!p.a)continue;
   if(p.a==255&&strength==256){out[k]=p;continue;}
   int fade=min(strength,fw(min(k,w-k)*.016f));
   int weight=(p.a*fade+128)>>8;
   auto b=out[k];
   out[k]={(uint8_t)min(255,(p.r*fade+b.r*(256-weight))>>8),(uint8_t)min(255,(p.g*fade+b.g*(256-weight))>>8),(uint8_t)min(255,(p.b*fade+b.b*(256-weight))>>8),255};
  }
 }
 for(int i=0;i<9;i++){
  double x0=675+130*i;
  float reach=i<idx?1.f:i>idx?0.f:percent;
  for(int y=1001;y<=1010;y++)
   for(int x=x0;x<x0+119;x++){
    float d=hypot(max(abs(x-x0-59)-55.,0.),y-1005.5);
    RGB c=mix({157,174,198,255},{255,130,0,255},fw(x0+reach*119-x));
    dst[y*W+x]=mix(dst[y*W+x],c,fw(3.8-d));
   }
 }
}
