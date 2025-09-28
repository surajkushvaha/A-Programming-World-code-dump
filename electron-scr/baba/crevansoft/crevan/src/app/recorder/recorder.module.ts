import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CanvasComponent } from './canvas/canvas.component';
import { RecorderRoutingModule } from './recorder-routing.module';
import { SharedModule } from '../shared/shared.module';
import { RecorderComponent } from './recorder/recorder.component';



@NgModule({
  declarations: [
    CanvasComponent,
    RecorderComponent
  ],
  imports: [
    CommonModule,
    RecorderRoutingModule,
    SharedModule
  ]
})
export class RecorderModule { }
