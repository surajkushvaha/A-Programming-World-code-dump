import { Component, ViewChild, viewChild, ChangeDetectionStrategy } from '@angular/core';
import WebViewer from '@pdftron/webviewer';
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'Apryse-trial';
  @ViewChild('viewer') viewer:any ;
  instance:any;
  async upload(evt:any){
    console.log(evt.target.files[0]);
    // let Core = (window as any).Core;
    // Core.setWorkerPath('../core/');

    // let document = await Core.createDocument(evt.target.files[0],{
    //   licensekey: 'demo:1719039797516:7fb5cc8803000000003a1fc0370dbf04dbfd76a382895f14d05a732fe0'
    // });
    // (window as any)['docx'] = document

    WebViewer.WebComponent({
      path:'assets/public',
    },this.viewer.nativeElement).then(instance=>{
      (window as any).instance = instance;
      this.instance = instance;
    })
  }
}
